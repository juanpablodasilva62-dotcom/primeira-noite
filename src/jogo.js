// A primeira noite, em primeira pessoa: a casa, a vila, a fuga. O que vem depois da porta tá em depois.js, e as falas em falas.js. Os números que mudam a sensação estão todos aqui em cima.
import * as T from '../lib/three.js';
import { criarMundo, altura, curva, LUGAR, ALDEIA, LAR, TERREIRO, CINZA, QUANTAS } from './mundo.js';
import { carregarTexturas } from './pintura.js';
import { criarMateriais, fazMao } from './mao.js';
import { criarNaMao } from './namao.js';
import { fazPlanta, fazFolha, PLANTA } from './planta.js';
import { lampiao } from './lampiao.js';
import { criarImagem } from './imagem.js';
import { arbusto, roseta } from './mata.js';
import { criarCacadores, carregarCorpos, corposOuNada, carregarRoupa, ROUPA } from './cacador.js';
import { criarGente } from './gente.js';
import { criarVeiculos } from './veiculos.js';
import * as som from './som.js';
import * as voz from './voz.js';
import { FALAS, PAPO, TCHAU, TREINO, MONTOU, PECA, ESCOLHA, AVISO, AINDA, LEMBRANCA, FIM, VO, EU, VOZ, NARRADOR } from './falas.js';
import { criarDepois, DEPOIS } from './depois.js';
import { criarLuta } from './luta.js';
import { criarChefe } from './chefe.js';
import { criarTreino } from './treino.js';
import { criarOficios } from './oficios.js';
import { MODELOS, vestir, aquecer } from './modelo.js';
import { corpoDaAvo } from './avo.js';
import { criarAbertura } from './abertura.js';
import { criarRumo, LINHA } from './rumo.js';
import { criarTrilho } from './trilho.js';
import { criarSopro, SOPRO } from './sopro.js';
import { criarSemente } from './semente.js';
import { criarFumo } from './fumo.js';
import { criarVisao, VISAO } from './visao.js';
import { criarLembrancas } from './lembrancas.js';
import { criarImpacto } from './impacto.js';
import { criarVida } from './vida.js';

const N = {
  anda: 3.4, foge: 5.9,          // você: andando (quieto) e correndo (faz barulho), em metros por segundo
  arranca: 11, freia: 13, noAr: 3.5, // a pressa pra pegar velocidade, pra parar e pra mudar de rumo no meio do pulo (quanto maior, mais seco)
  pulo: 4.7, peso: 13.5, guarda: .14, // força do pulo e da queda; e quanto antes de pôr o pé no chão já dá pra pedir o próximo pulo, em segundos
  ronda: 1.7, corre: 6.2,        // o caçador: rondando e atrás de você (corre mais que você: em linha reta não dá, tem que sumir ou soprar)
  visao: 13, angulo: .72,        // até onde ele enxerga e a abertura do olhar
  ouvir: 9,                      // correndo ou pulando mais perto que isso, ele te ouve mesmo de costas. Andando, não
  perceber: 1.1,                 // segundos te vendo até ele correr
  prende: 5,                     // segundos preso no cipó (ele não te pega mais de encostar: agora ele golpeia, e os números disso estão no quadro LUTA, em luta.js)
  corte: 2.6,                    // quanto a câmera fica no mascarado virando, quando a luz sai branca
  pega: [1.3, 1.6],              // pegar a folha: quanto espera depois das cabeças virarem, e quanto dura a mão indo e voltando
  puxa: .42, puxaFolha: 1.1,     // segundos puxando o ar antes de soltar (na fuga e na primeira magia)
  tenta: 2,                      // na folha, quantas vezes sai só ar antes da primeira luz
  canto: [.16, .6, .5, [1.05, 1.45]], // objeto barrando o rumo: depois de quantos segundos o corpo contorna, a que fração da velocidade, abaixo de que fração do passo conta como barrado, e quanto ele vira de lado pra contornar (primeiro menos, depois mais)
  vao: .76,                      // vão entre dois objetos menor que isto (o corpo tem .64) é fechado: ninguém passava, e quem tentava encalhava
  alcance: 10, recarga: 8,       // alcance do branco e quanto demora pra soprar de novo
  moita: 1.5, fecha: .16,        // raio da moita e quanto tempo parado até a folha fechar
};
// a parada: o caçador trava no meio do passo e vira a máscara. Só na volta, e só saindo da ronda
const TRAVA = {
  de: 7, ate: 15,                // segundos entre uma parada sorteada e outra
  espera: 5,                     // depois de travar, o mínimo até poder travar de novo (sorteada ou por barulho)
  angulo: 1.15,                  // quanto a visão vira junto com a cabeça: 66 graus
  // daqui pra baixo é o relógio do movimento no modelo. Mudar aqui sem mudar o modelo separa a visão do corpo
  dura: 3.6, freia: .3,          // duração inteira; segundos até parar
  vira: .8, virou: 1,            // a cabeça começa a virar e chega no lado
  desvira: 2.8, voltou: 3.45,    // começa a voltar e chega na frente
  anda: 3.38,                    // o passo recomeça
};
const $ = (i) => document.getElementById(i), V = (x, y, z) => new T.Vector3(x, y, z), lim = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
const giro = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), suave = (k) => k * k * (3 - 2 * k);
// #fluidez mostra os quadros por segundo com o corpo novo, e #fluidez-antes com o boneco antigo: mesma qualidade nos dois, pra comparar no mesmo aparelho
const mede = location.hash.startsWith('#fluidez'), antigo = location.hash === '#fluidez-antes', teste = location.hash.startsWith('#teste'), guarda = (k, v) => { try { localStorage.setItem(k, v); } catch {} }, busca = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

let r; try { r = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: teste }); }
catch (e) { $('jogar').hidden = true; $('resumo').textContent = 'Esse aparelho não conseguiu abrir o 3D do jogo. Me manda um print desta tela.'; throw e; }
// memória de vídeo: com tudo na placa, as pinturas pedem uns 370 MB. Aparelho de pouca memória, ou que já deixou o 3D cair uma vez, carrega todas menores (a biblioteca encolhe sozinha o que passar do teto)
{ const mem = navigator.deviceMemory || 8, teto = Math.min(+busca('pytuna-pintura') || 4096, mem <= 2 ? 512 : mem <= 4 ? 1024 : 4096); if (teto < r.capabilities.maxTextureSize) r.capabilities.maxTextureSize = teto; }
r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.62; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
const cena = new T.Scene(), cam = new T.PerspectiveCamera(70, 1, .09, 400); cam.rotation.order = 'YXZ'; cena.add(cam);
let nitidez = Math.min(devicePixelRatio || 1, 1.25); const imagem = criarImagem(r);
const ajustar = () => { r.setPixelRatio(nitidez); r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 84 : 70; cam.updateProjectionMatrix(); imagem.ajustar(); arrumaFolhas(); };
if (!location.hash.includes('bonecos')) aquecer();
const vemCorpo = antigo || location.hash === '#teste-boneco' ? Promise.resolve(null) : carregarCorpos(4); vemCorpo.catch(() => {}); const vemRoupa = Promise.all(antigo ? [] : Object.keys(ROUPA).map(carregarRoupa));
let tx; try { tx = await carregarTexturas((k) => { $('jogar').textContent = `Carregando ${Math.round(k * 100)}%`; }); } catch (e) { $('jogar').textContent = 'Não carregou. Recarrega a página.'; throw e; }
$('jogar').textContent = 'Plantando a mata…'; await new Promise((ok) => setTimeout(ok, 40));
const mundo = criarMundo(cena, tx), mats = criarMateriais(tx); mundo.fogos[1].aceso = false; mundo.fogos[1].luz.visible = false;
// carrinho e prancha existem, mas nesta noite não rodam: são mais rápidos que o caçador e matariam a fuga
const CARRO = mundo.carro.g.position, PRANCHA = (() => { const c = mundo.casas[4], s = Math.sin(c.t), k = Math.cos(c.t), a = -2.62 * 1.12, b = 4.75 * .92; return V(c.x + a * k + b * s, altura(c.x, c.z) + .22, c.z - a * s + b * k); })();
criarVeiculos({ cena, mundo, mats, som, tremer() {} }).parados(PRANCHA.x, PRANCHA.y, PRANCHA.z, mundo.casas[4].t + .15);

// ---------- lugares: tudo no mapa que já existia (aldeia, estrada e a trilha da mica) ----------
const CASA = mundo.porta, FOLHA = V(LUGAR.mica.x - .6, 0, LUGAR.mica.z + .4);
const longeDeTudo = (x, z, folga) => { for (let k = 0; k < 30; k++) { let mexeu = false; for (const [a, b, q] of mundo.solidos) { const dx = x - a, dz = z - b, R = q + folga, d = Math.hypot(dx, dz) || .01; if (d < R) { x = a + dx / d * R; z = b + dz / d * R; mexeu = true; } } if (!mexeu) break; } return V(x, 0, z); };
// na ida a marca vai na frente, pelo caminho; na volta aponta direto pra casa e você escolhe por onde ir
const CAMINHO = [[CASA.x, CASA.z], [-12.6, .5], [-8.6, .25], [-6.6, -.1], [-4.6, -.5], [curva(1), .5], // da porta até a estrada passa no corredor entre a banca da Oleira e a forja
   [curva(-9), -9], [curva(-18), -18], [curva(-27), -27], [-4, -33.6], [3, -35.6], [10, -37], [18, -43], [24, -43.6], [FOLHA.x, FOLHA.z]].map(([x, z]) => V(x, 0, z));
const naEstrada = (z, lado) => [curva(z) + lado, z];
const MOITAS = [naEstrada(-7, 6.4), naEstrada(-13, -6.4), [11.5, -20.5], naEstrada(-25.5, -7.2), [4.4, -33], [.5, -38.6], [6.5, -33.4], [12.6, -42.6], [17, -38.4], [22.5, -46.4], [24.6, -40.4],
  [-14.4, -19], [10, -27], [9, -17], [16.5, -30.5], [6.5, -10], [-5.5, 8.6], [-3.6, -4.6]].map(([x, z]) => longeDeTudo(x, z, 1));
for (const m of [...MOITAS, FOLHA]) m.y = altura(m.x, m.z);

let murcha;
// moita: roda de folha larga com o meio oco, pra caber alguém agachado
{ const mF = mundo.ramo('guaimbe', .02, 1, [1.7, 1.75, 1.5]), mR = mundo.ramo('ramoB', .03, 1, [1.5, 1.6, 1.4]), partes = [], ramos = [], [, f] = roseta(11, .7, .72), a = arbusto(9, 1.05);
  for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283, g = f.clone(); g.rotateY(t); g.translate(Math.cos(t) * .95, 0, Math.sin(t) * .95); partes.push(g); const h = a.clone(); h.scale(.8, .95, .8); h.rotateY(t * 2); h.translate(Math.cos(t + .5) * 1.05, 0, Math.sin(t + .5) * 1.05); ramos.push(h); }
  const M = new T.Matrix4(), S = V(1, 1, 1), ms = []; for (const [g, m] of [[T.mergeGeometries(partes), mF], [T.mergeGeometries(ramos), mR]]) { const o = new T.InstancedMesh(g, m, MOITAS.length); MOITAS.forEach((p, i) => o.setMatrixAt(i, M.makeRotationY(i * 1.3).setPosition(p.x, p.y, p.z))); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; cena.add(o); ms.push(o); }
  // a moita em que você tá murcha pra dar lugar à folhagem do rosto
  murcha = (q, k) => { const i = MOITAS.indexOf(q); if (i < 0) return; for (const o of ms) { o.setMatrixAt(i, M.makeRotationY(i * 1.3).scale(S.set(1, 1 - .62 * k, 1)).setPosition(q.x, q.y, q.z)); o.instanceMatrix.needsUpdate = true; } }; }
// pingo de breu marca onde dá pra sumir
const pingos = (() => { const p = []; for (const m of MOITAS) for (let i = 0; i < 12; i++) { const a = i * 2.4, d = .75 + (i * .37 % 1) * .75; p.push(m.x + Math.cos(a) * d, m.y + .35 + (i * .61 % 1) * 1, m.z + Math.sin(a) * d); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const o = new T.Points(g, new T.PointsMaterial({ map: tx.brilho, color: new T.Color(2.4, 1.35, .4), size: .2, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); o.frustumCulled = false; cena.add(o); return o; })();

// ---------- a folha do remédio: fechada, e abre no branco ----------
// (pedido do Juan) é um pé de cannabis de verdade, com a flor no topo: o modelo veio do Meshy e mora em planta.js. Fechado, as folhas caem; no branco, sobem e abrem
const planta = fazPlanta(); planta.position.set(FOLHA.x, FOLHA.y, FOLHA.z); planta.rotation.y = -1.46; cena.add(planta); // virado pra as duas folhas soltas ficarem do lado de quem chega (a pedra fecha o outro lado)
// uma luz só: fica na planta até você pegar a folha, depois anda na sua mão
const luzFolha = new T.PointLight(0xb6da74, 0, 8, 1.5); cena.add(luzFolha); let veio = 0;
const plHalo = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: 0xa8e070, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .5 })); plHalo.position.set(FOLHA.x, FOLHA.y + .72, FOLHA.z); plHalo.scale.setScalar(2.5); cena.add(plHalo);
// o brilho é um cartão virado pra você: onde ele entrava na terra aparecia um risco reto no chão. Agora ele some devagar antes de encostar
plHalo.material.onBeforeCompile = (s) => { s.uniforms.chao = { value: plHalo.position.y - .72 }; s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vAlto; uniform float chao;\nvoid main() {').replace('gl_Position = projectionMatrix * mvPosition;', 'gl_Position = projectionMatrix * mvPosition; vAlto = (inverse(viewMatrix) * mvPosition).y - chao;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vAlto;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a *= smoothstep(.02, .5, vAlto);'); };

// mão com a folha, depois que ele pega
const mao = new T.Group(); { const h = fazMao(mats, 1.8); h.position.y = -.05; mao.add(h); // o braço comprido: na colheita ele estica, e o cotovelo cortado aparecia na tela
  const l = fazFolha(); l.position.set(0, -.035, 0); l.rotation.y = -.35; mao.add(l); mao.talo = mao.lamina = l; mao.position.set(.3, -.27, -.56); mao.rotation.set(-.12, .15, -.16); mao.visible = false; cam.add(mao); }
// (pedido do Juan) "na hora que ela puxa a manga dele pra costurar, não dá pra ver a mão dele, não dá pra ver a manga": o seu braço esquerdo estendido pra vó,
// com a manga de algodão cru aberta num rasgo. Os pontos de linha vermelha vão aparecendo enquanto ela costura
const MANGA = { onde: [.22, -.17, -.5], giro: [.5, -1.5, 0], roda: -.55, cai: 1, pontos: 7, cada: 1.5 }; // onde o braço fica na tela, pra que lado a manga mostra o rasgo, quantos pontos e de quantos em quantos segundos
const manga = (() => { const g = fazMao(mats, 1.5), h = g.children[0], de = V(.035, -.004, .098), d = V(.1, -.2, .5).sub(de).normalize(), q = new T.Quaternion().setFromUnitVectors(V(0, -1, 0), d), semN = (m) => { m.fog = false; return m; };
  // o pano: algodão cru de trama grossa, com fio mais escuro solto aqui e ali
  const trama = (() => { const cv = document.createElement('canvas'), n = cv.width = cv.height = 128, x = cv.getContext('2d'), im = x.createImageData(n, n); for (let y = 0; y < n; y++) for (let k = 0; k < n; k++) { const i = (y * n + k) * 4, fio = ((k >> 1) + (y >> 1)) % 2, l = (fio ? 1 : .8) * (.92 + .08 * Math.sin(k * .8 + Math.sin(y * .19) * 3)) * (.94 + .06 * Math.sin(y * 1.3 + Math.sin(k * .11) * 2)); [214, 192, 150].forEach((v, q) => { im.data[i + q] = v * l; }); im.data[i + 3] = 255; } x.putImageData(im, 0, 0); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 5); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; })();
  const pano = semN(new T.MeshStandardMaterial({ map: trama, vertexColors: true, roughness: 1, side: T.DoubleSide })), L = 96, F = 40, gp = new T.CylinderGeometry(1, 1, 1, F, L, true), pp = gp.attributes.position, cor = new Float32Array(pp.count * 3), sua = (a, b, v) => { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  for (let n = 0; n < pp.count; n++) { const u = .5 - pp.getY(n), a = Math.atan2(pp.getX(n), pp.getZ(n)), w = a - MANGA.roda, cos = Math.cos(w), sen = Math.sin(w), y = -.05 - u * .75, barra = 1 - sua(.02, .035, u), perto = Math.exp(-(((y + .25) / .1) ** 2)) * sua(.3, .95, cos); // perto: em volta do rasgo
    // dobra atravessada, irregular, mais funda embaixo e perto do punho, onde o pano junta; embaixo do braço ele cai
    const dobra = (Math.sin(u * 46 + 1.7 * Math.sin(w * 1.5 + 1) + 2 * Math.sin(u * 9)) * .5 + Math.sin(u * 27 - w * 1.4 + 2) * .5) * (.0035 + .006 * Math.exp(-u * 5)) * (1 - perto * .7), franze = perto * .0022 * Math.sin((y + .25) * 270), cai = sua(-.1, 1, -sen * MANGA.cai) * (.018 + .014 * Math.sin(u * 7 + .6)), r = .047 + .03 * u + .004 * Math.sin(u * 11 + w) + dobra + franze + barra * .004 + (u < .001 ? -.004 : 0);
    pp.setXYZ(n, Math.sin(a) * (r + cai), y + .012 * Math.sin(a * 2 + 1) * (1 - u), Math.cos(a) * (r + cai) * .92); const l = lim(.86 + dobra * 34 + franze * 50 - cai * 6 - (Math.abs(u - .04) < .006 ? .22 : 0) - perto * .06, .42, 1.12); cor[n * 3] = l; cor[n * 3 + 1] = l * .985; cor[n * 3 + 2] = l * .95; }
  gp.setAttribute('color', new T.BufferAttribute(cor, 3)); gp.computeVertexNormals(); const s = new T.Mesh(gp, pano); s.position.copy(de); s.quaternion.copy(q); h.add(s);
  const c = new T.Group(); c.rotation.y = MANGA.roda; s.add(c); const rasgo = new T.Shape(); rasgo.moveTo(0, .085); rasgo.quadraticCurveTo(.013, 0, 0, -.085); rasgo.quadraticCurveTo(-.013, 0, 0, .085);
  const r = new T.Mesh(new T.ShapeGeometry(rasgo), semN(new T.MeshBasicMaterial({ color: 0x5a3a26, side: T.DoubleSide }))); r.position.set(0, -.25, .0635); c.add(r); g.pontos = [];
  const linha = semN(new T.MeshBasicMaterial({ color: 0xc4442a })); for (let i = 0; i < MANGA.pontos; i++) { const p = new T.Mesh(new T.BoxGeometry(.03, .0045, .004), linha); p.position.set(0, -.25 - .07 + i * .14 / (MANGA.pontos - 1), .066); p.rotation.z = i % 2 ? .35 : -.35; p.visible = false; c.add(p); g.pontos.push(p); }
  // a agulha de cobre: fura, some, sai do outro lado do rasgo e puxa a linha
  { const ag = new T.Group(), ac = new T.Mesh(new T.CylinderGeometry(.0016, .0004, .062, 6).rotateX(-Math.PI / 2), semN(new T.MeshStandardMaterial({ color: 0xd08a48, metalness: .7, roughness: .3, emissive: 0x6a3410, emissiveIntensity: .6 }))), fio = new T.Mesh(new T.CylinderGeometry(.0011, .0011, 1, 4).translate(0, .5, 0), linha), A = V(0, 0, 0), Bv = V(0, 0, 0), cima = V(0, 1, 0); ag.add(ac); c.add(ag, fio);
    g.costura = (t) => { const n = t / MANGA.cada, i = Math.min(MANGA.pontos - 1, Math.floor(n)), k = n - Math.floor(n), some = n < 0 || n >= MANGA.pontos; ag.visible = fio.visible = !some; if (some) return; const y = -.25 - .07 + i * .14 / (MANGA.pontos - 1), lado = i % 2 ? 1 : -1, fura = k < .3 ? sua(0, .3, k) : 1 - sua(.3, .62, k), puxa = sua(.45, .85, k) * (1 - sua(.9, 1, k)); A.set(lado * (.013 - .026 * sua(.2, .5, k)), y, .064); ag.position.set(A.x + .02 * puxa, y + .035 * puxa, .1 - .045 * fura + .05 * puxa); ag.rotation.set(-.35 + .5 * puxa, lado * .5 * (1 - puxa), 0); Bv.copy(ag.position); Bv.z += .02; Bv.sub(A); const d = Math.max(.001, Bv.length()); fio.position.copy(A); fio.quaternion.setFromUnitVectors(cima, Bv.divideScalar(d)); fio.scale.set(1, d, 1); }; }
  g.scale.x = -1; g.position.set(...MANGA.onde); g.rotation.set(...MANGA.giro); g.visible = false; g.k = 0; cam.add(g); return g; })();

// ---------- folhagem que fecha na frente do rosto ----------
const folhas = new T.Group(); cam.add(folhas); const FP = [], sem = ((s) => () => (s = s * 16807 % 2147483647) / 2147483647)(91);
{ const g = {}; for (const n of ['larga', 'guaimbe']) { const p = new T.PlaneGeometry(1, 1); p.translate(0, .5, 0); g[n] = p; }
  const tom = [[.05, .12, .1], [.075, .16, .11], [.035, .085, .085], [.1, .19, .1]].map((c) => ['larga', 'guaimbe'].map((n) => new T.MeshBasicMaterial({ map: tx[n], color: new T.Color(...c), alphaTest: .45, side: T.DoubleSide, fog: false })));
  // três voltas: a de dentro faz a beirada do vão, as de fora tapam o resto
  [[24, 1, 1.05, .56], [22, 1.45, 1.3, .48], [20, 2.05, 1.6, .4]].forEach(([n, raio, tam, z], v) => { for (let i = 0; i < n; i++) { const gu = v > 0 && sem() < .35, m = { p: V(0, 0, 0), q: new T.Quaternion(), s: V(1, 1, 1), geo: g[gu ? 'guaimbe' : 'larga'], mat: tom[v === 0 ? (i % 2 ? 1 : 3) : v === 1 ? i % 2 : 2][gu ? 1 : 0] }; FP.push({ m, a: (i + sem() * .7) / n * 6.283, r: raio * (.9 + sem() * .34), t: tam * (.85 + sem() * .35), l: gu ? 1 : .5, z: z + sem() * .05, f: sem() * 6, torto: (sem() - .5) * .7, atraso: sem() * .3 }); } });
  // folhas do mesmo tom vão numa leva só
  for (const mt of tom.flat()) { const l = FP.filter((q) => q.m.mat === mt); if (!l.length) continue; const o = new T.InstancedMesh(l[0].m.geo, mt, l.length); o.frustumCulled = false; folhas.add(o); l.forEach((q, i) => { q.leva = o; q.i = i; }); } }
const m4 = new T.Matrix4(), eixoZ = V(0, 0, 1);
let meiaAlt = 1, vaoX = .7, vaoY = .4; function arrumaFolhas() { meiaAlt = Math.tan(cam.fov * Math.PI / 360); vaoX = cam.aspect < 1 ? cam.aspect * .74 : Math.min(.86, cam.aspect * .5); vaoY = cam.aspect < 1 ? .34 : .44; }
let naMoita = null, fechou = 0, balX = 0, balY = 0;
function mexerFolhas(dt) {
  fechou = mix(fechou, P.esc ? 1 : 0, 1 - Math.exp(-(P.esc ? 7 : 11) * dt)); folhas.visible = fechou > .01; if (P.esc) naMoita = j.ultima; if (naMoita) { murcha(naMoita, fechou); if (!P.esc && fechou < .02) { murcha(naMoita, 0); naMoita = null; } } if (!folhas.visible) return;
  for (const q of FP) { const k = suave(lim((fechou - q.atraso) / (1 - q.atraso), 0, 1)), fora = (1 - k) * 2.4, h = meiaAlt * q.z, c = Math.cos(q.a), s = Math.sin(q.a), v = Math.sin(j.t * 1.1 + q.f) * .02;
    // base do lado de fora, ponta virada pro vão
    const px = c * (vaoX * q.r + q.t + fora) + balX * (1 + q.f * .06) + v, py = s * (vaoY * q.r + q.t + fora) + balY; q.leva.setMatrixAt(q.i, m4.compose(q.m.p.set(px * h, py * h, -q.z), q.m.q.setFromAxisAngle(eixoZ, Math.atan2(-c, s) + Math.PI + q.torto * .5 + v), q.m.s.set(q.t * q.l * h, q.t * h, 1))); }
  for (const o of folhas.children) o.instanceMatrix.needsUpdate = true;
}

// ---------- passo do caçador em cor de breu, por cima da folha ----------
const PASSOS = Array.from({ length: 30 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: new T.Color(2.2, 1.1, .3), blending: T.AdditiveBlending, depthTest: false, depthWrite: false, fog: false, opacity: 0 })); s.renderOrder = 20; s.k = 0; cena.add(s); return s; }); let pi = 0;
const LADOS = [...document.querySelectorAll('.lado')].map((e) => ({ e, k: 0 })), tmp = V(0, 0, 0);
// onde ele tá em relação ao seu olhar: 0 na frente, + direita, - esquerda
const rumoDe = (p) => giro(Math.atan2(-(p.x - P.x), -(p.z - P.z)), P.yaw);
function passoDele(k, d, i) {
  const a = rumoDe(k.o.position), corre = k.vel > 2.6; som.passoDele(d, lim(Math.sin(a), -.95, .95), corre);
  if (fechou > .5 && d < 22) { const s = PASSOS[pi++ % PASSOS.length], l = (k.pe = -(k.pe || 1)) * .15; s.position.set(k.o.position.x + Math.cos(k.ang) * l, k.o.position.y + .06, k.o.position.z - Math.sin(k.ang) * l); s.scale.set(.75, .4, 1); s.k = 1; }
  // fora da vista: a beirada da tela acende do lado de onde vem
  if ((P.esc || k.est === 'corre') && d < 16) { const meio = Math.atan(meiaAlt * cam.aspect); if (Math.abs(a) > meio * .92) { const L = LADOS[i]; L.k = lim(1.25 - d / 16, .25, 1); L.e.classList.toggle('mau', k.est === 'corre'); const tras = Math.abs(a) > 2.3; L.e.style.left = tras ? `${50 + Math.sin(a) * 45}%` : a > 0 ? '100%' : '0%'; L.e.style.top = tras ? '104%' : '50%'; L.e.style.rotate = tras ? '90deg' : '0deg'; } }
}

// ---------- névoa branca ----------
const nevoaT = tx.suave;
const nevoa = Array.from({ length: 44 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: nevoaT, color: 0xdcebff, transparent: true, opacity: 0, depthWrite: false, fog: false })); s.v = V(0, 0, 0); s.k = 0; s.visible = false; cena.add(s); return s; }); let manchas = 0;
// o cinza velho: uma mancha antiga na beira do caminho da folha. Quem passa por ela na ida já sabe o que é chão cinza quando o seu sopro sair branco
const VELHO = { x: curva(-21) - 7.5, z: -21, r: 5.2 };
// de noite tudo é azul e o cinza some: o que marca o lugar são os troncos secos, claros, sem casca e sem folha
{ const geos = [], m = new T.MeshStandardMaterial({ color: 0xb9b6ac, roughness: 1, emissive: 0x4a4a48, emissiveIntensity: .55 });
  for (let i = 0; i < 6; i++) { const a = i * 2.4 + .5, r = 1 + (i * 1.7) % (VELHO.r - 1.2), x = VELHO.x + Math.cos(a) * r, z = VELHO.z + Math.sin(a) * r, h = 2.6 + (i % 3) * 1.1, y = altura(x, z), incl = new T.Matrix4().makeRotationZ(((i % 3) - 1) * .09);
    const t = new T.CylinderGeometry(.05, .17, h, 6).translate(0, h / 2, 0); t.applyMatrix4(incl); geos.push(t.translate(x, y, z));
    for (let g = 0; g < 2 + i % 2; g++) { const gal = new T.CylinderGeometry(.015, .05, 1 + g * .3, 5).translate(0, .5 + g * .15, 0).rotateZ((g % 2 ? 1 : -1) * (.75 + g * .2)).rotateY(i + g * 2.1).translate(0, h * (.5 + g * .17), 0); gal.applyMatrix4(incl); geos.push(gal.translate(x, y, z)); }
    mundo.solidos.push([x, z, .2]); }
  const o = new T.Mesh(T.mergeGeometries(geos), m); o.castShadow = true; cena.add(o); }
function cinza(x, z, raio, de = .5) { const m = CINZA.value[manchas++ % CINZA.value.length]; m.set(x, z, de, 1); m.alvo = raio; QUANTAS.value = Math.min(manchas, CINZA.value.length); }
// a luz amarela também tira a cor do chão, só que devolve: a mesma mancha do branco, num lugar que ninguém tá usando (quanto: de 0 a 1). É assim que se vê a diferença, sem ler
function empresta(x, z, raio, quanto) { const n = Math.min(manchas, CINZA.value.length - 1), m = CINZA.value[n], on = quanto > .01; if (on) m.set(x, z, raio * (.4 + .6 * quanto), quanto); else if (n === manchas) m.w = 0; m.alvo = 0; QUANTAS.value = on ? n + 1 : Math.min(manchas, CINZA.value.length); }

// ---------- caçadores ----------
const corpos = await corposOuNada(vemCorpo); await corposOuNada(vemRoupa); const cacs = criarCacadores(cena, 3, tx, corpos && corpos.slice(0, 3)), chefeK = criarCacadores(cena, 1, tx, corpos && corpos.slice(3))[0]; // o quarto corpo é o do Acendedor
const luzes = [0, 1].map(() => { const l = new T.SpotLight(0xffb45e, 0, 20, .5, .7, 1.15); cena.add(l, l.target); return l; });
const POSTO = [[...naEstrada(-13, 5.7)], [...naEstrada(-30, -5.6)], [16, -39.4]].map(([x, z]) => longeDeTudo(x, z, .5));
const RONDA = [[[1, 2.5], [6.5, -7], naEstrada(-7, 2), [3.5, -7.5], naEstrada(-5, -2.5)], [[-5, -29], [3.5, -35.6], [12, -38.6], [20, -43.4], [8, -37], [-3, -33]], [[16, -35], [10, -25], [6, -15], [13, -11], [17.5, -25]]].map((l) => l.map(([x, z]) => longeDeTudo(x, z, .6)));
const j = { fase: 'inicio', t: 0, rec: 0, medo: 0 }, P = { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, esc: false, anda: 0, vel: 0, passo: 0, baixo: 0, trava: 0 };
const tecla = {}, dedo = { x: 0, y: 0 }; let pausado = false, dicaAte = 0, jogadas = 0, conversa = null;
const noDedo = (a, b) => document.body.classList.contains('dedo') ? a : b;
// o aviso certo pra quem joga no mouse ou no dedo (os textos estão em falas.js)
const av = (k) => { const t = AVISO[k]; return typeof t === 'string' ? t : noDedo(t.dedo, t.mouse); };
function escreve(t, s = 0) { $('dica').textContent = t; if (t) j.dicaDe = j.t; if (conversa) { conversa = null; voz.cala(); } dicaAte = s ? j.t + s : 0; }
// fala firme (a do Acendedor, no meio da luta) não some por causa de um aviso: o aviso espera na fila
function dica(t, s = 0) { if (conversa?.firme) { if (t) j.fila.push([t, j.t + 9, s || 3.5, 1]); return; } escreve(t, s); }
// aviso pequeno: espera a legenda da vez sair, e desiste se demorar
// vários podem esperar na fila, na ordem; cada um tem o seu tempo de tela (s) e desiste se ficar velho (fica)
// na volta, o que ensina espera a calma: com mascarado em cima ninguém lê. ja: 1 não espera nada, 2 só espera ninguém tá te caçando
function lembrar(k, t, s = 3.5, fica = 8, ja = 0) { if (j.avisou[k]) return; j.avisou[k] = 1; j.fila.push([t, j.t + fica, s, ja, k]); }
const cacado = () => chefe.ativo() || cacs.some((k) => !k.apagado && ['corre', 'avisa', 'golpe', 'recupera'].includes(k.est)), calmo = () => j.fase !== 'volta' || (j.min ?? 99) > 9 && !cacado();
function arredores() {
  if (j.fase === 'ida') { if (dist(VELHO, P) < VELHO.r + 4) lembrar('velho', av('velho'), 6); if (dist(CARRO, P) < 4) lembrar('carro', av('oleo')); if (dist(PRANCHA, P) < 2.6) lembrar('prancha', av('prancha')); }
  if (j.podeCatar) { if (!j.avisou.lume && lembrancas.NUV.some((n) => !n.foi && dist(n, P) < 9)) lembrar('lume', av('lume'), 5, 12); if (j.lume) lembrar('lume2', av('lume2'), 5, 40); }
  if (!j.fila.length || j.men >= 3 && j.men < 7) return; const livre = j.fase === 'volta' && chefe.K.apagado; j.fila = j.fila.filter((q) => j.t <= q[1] && !(livre && ['mica', 'facho', 'corre', 'sopro'].includes(q[4]))); /* com o Acendedor apagado só falta entrar em casa: o que ensina a fugir não serve mais */ if ($('dica').textContent || conversa || j.escolhe || P.esc) return; const c = calmo(), i = j.fila.findIndex((q) => c || q[3] === 1 || q[3] === 2 && !cacado()); if (i >= 0) { const [t, , s] = j.fila.splice(i, 1)[0]; dica(t, s); }
}
function usar() { if (j.escolhe) return j.confirma(); if (visao.pula()) return; if (VILA.includes(j.fase) || DEPOIS.includes(j.fase)) return agir(); if (j.fase === 'volta' && luta.usar()) return; if (['ida', 'volta'].includes(j.fase) && !(j.botao && j.rec <= 0) && dist(CARRO, P) < 4) { som.nao(); dica(av('oleo'), 2.5); return; } soprar(); }

// ---------- a casa e a vila, antes de escurecer ----------
const VILA = ['abre', 'casa', 'vila', 'noite'], SOLTO = ['casa', 'vila', 'ida', 'folha', 'volta', 'radio', 'conta'];
const noChao = (c, a, b) => { const s = Math.sin(c.t), k = Math.cos(c.t); a *= 1.12; b *= .92; return V(c.x + a * k + b * s, altura(c.x, c.z) + .22, c.z - a * s + b * k); };
const LARC = mundo.casas[4], MOITA_M = MOITAS[16], gente = criarGente(cena, tx), virado = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
// (pedido do Juan) a casa do Ferreiro fica na roda da vila, não na frente dela: é a casa do lado da sua, com a forja no puxado. lote(): metros pro lado e pra frente dessa casa
const CASA_FE = mundo.casas[3], BEIRA = V(CARRO.x - 1.2, 0, CARRO.z - 1.9), lote = (u, w) => { const s = Math.sin(CASA_FE.t), k = Math.cos(CASA_FE.t), x = CASA_FE.x + u * k + w * s, z = CASA_FE.z - u * s + w * k; return V(x, altura(x, z), z); };
const POVO = (() => {
  const f = V(BEIRA.x, 0, BEIRA.z), fe = lote(-2, 8.5), t = noChao(mundo.casas[0], .9, 5.6), m = V(MOITA_M.x - .45, 0, MOITA_M.z - .75), meio = { x: ALDEIA.x, z: ALDEIA.z }; t.y += 2.86; f.y = altura(f.x, f.z); m.y = altura(m.x, m.z); /* a oleira fica na beira do caminho entre a sua porta e a estrada */ const ol = (() => { const dx = f.x - CASA.x, dz = f.z - CASA.z, d = Math.hypot(dx, dz), q = longeDeTudo(CASA.x + dx / d * 7.5 + dz / d * 2.9, CASA.z + dz / d * 7.5 - dx / d * 2.9, .8), o = V(q.x, altura(q.x, q.z), q.z); o.lado = V(-dz / d, 0, dx / d); return o; })(); // do lado de fora do terreiro (o chão do Acendedor), virada pro caminho, com o forno dela atrás
  return [{ id: 'ferreiro', nome: 'Ferreiro', p: fe, ang: 0, raio: 3.4, corpo: .5 }, { id: 'acaua', nome: 'Acauã', p: t, ang: virado(t, meio), raio: 6.6, corpo: 0 }, { id: 'menina', nome: 'Menina-quati', p: m, ang: virado(m, CARRO), raio: 3.3, corpo: .42 }, { id: 'oleira', nome: 'Oleira', p: ol, ang: virado(ol, { x: ol.x + ol.lado.x, z: ol.z + ol.lado.z }), raio: 3.9, corpo: .45 }].map((q) => { const g = gente[q.id]; g.o.position.copy(q.p); g.o.rotation.y = q.ang; return Object.assign(q, { g, n: 0, fala: 0, olha: 0, sobe: 0 }); });
})();
// quem tá dentro de casa e precisa sair (ou o contrário) segue a marca até a porta, não através da parede
const SAIDA = noChao(LARC, 0, 6.2), naToca = (p) => { const [a, b] = naCasa(p.x, p.z, LARC); return Math.hypot(a, b) < 5; }; SAIDA.alto = 1.7;
const VOVO = { nome: VO, g: gente.vo, fala: 0, folego: 0, deitada: false, corpo: null }; // corpo: o modelo 3D dela (avo.js), quando carrega
// ---------- a menina mostra a luz dela (j.men): 0 na moita, 1 saindo, 2 esperando no caminho de casa, 3 mostra, 4 a luz acende, 5 espera você soprar, 6 saiu só ar, 7 voltando, 8 de volta na moita ----------
const MENINA = POVO[2], M_MOITA = MENINA.p.clone(), M_ESPERA = (() => { const f = BEIRA, d = Math.hypot(f.x - CASA.x, f.z - CASA.z) || 1, c = Math.hypot(ALDEIA.x - CASA.x, ALDEIA.z - CASA.z), p = V(CASA.x + (f.x - CASA.x) / d * 5 + (ALDEIA.x - CASA.x) / c * 2.4, 0, CASA.z + (f.z - CASA.z) / d * 5 + (ALDEIA.z - CASA.z) / c * 2.4); p.y = altura(p.x, p.z); return p; })(); MENINA.p.alto = 1.75;
const BREU = 0xb8640f, VERDE_FOLHA = 0xb6da74, luzinha = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: new T.Color(2.7, 1.15, .26), blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })); luzinha.visible = false; cena.add(luzinha);
// o empréstimo que ela mostra: até onde o chão perde a cor (metros) e a hora de cada coisa (segundos). Ela agacha e põe as mãos no chão, levanta com a luz na concha das duas mãos, segura, agacha de novo e devolve
const EMP = { raio: 2.6, chao: .7, tira: .75, tirou: 1.7, emPe: 1.75, desce: 3.1, devolve: 3.75, devolveu: 4.7, fim: 5.4, desceMao: .13 };
const rampa = (t, a, b) => { const u = lim((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const podeAr = () => j.fase === 'vila' && j.men >= 5 && !conversa && !j.escolhe && (j.men === 5 || !(j.perto && resta(j.perto).length));
// o sopro antes de aprender: só ar. Não acende, não deixa cinza, não chama ninguém
function ar() { if (pausado || !podeAr() || j.arT > 0) return; j.arT = 1.2; som.assopra(); P.parado = -.3; if (j.men === 5) { j.men = 6; j.mt = 0; dica(''); } else dica(av('soAr'), 2.5); }
// no amanhecer ela vem correndo do terreiro até a sua porta e acende a luz na palma
function aula(dt) {
  const q = MENINA, ux = (ALDEIA.x - LARC.x) / 16.5, uz = (ALDEIA.z - LARC.z) / 16.5, ate = V(LARC.x + ux * 9.3 - uz * .35, 0, LARC.z + uz * 9.3 + ux * .35);
  if (j.aula === 1) { j.aula = 2; q.p.set(LARC.x + ux * 16 - uz * 3, 0, LARC.z + uz * 16 + ux * 3); q.sobe = 1; q.n = 1; j.luzM = 0; }
  const dx = ate.x - q.p.x, dz = ate.z - q.p.z, d = Math.hypot(dx, dz), v = Math.min(d, 4.2 * dt); q.anda = 0;
  if (d > .05) { q.p.x += dx / d * v; q.p.z += dz / d * v; q.ang = Math.atan2(dx, dz); q.anda = 1; } else q.ang += giro(q.ang, virado(q.p, cam.position)) * Math.min(1, dt * 5);
  q.p.y = altura(q.p.x, q.p.z); q.g.o.position.x = q.p.x; q.g.o.position.z = q.p.z; j.luzM = mix(j.luzM || 0, d > .05 ? 0 : 1, Math.min(1, dt * 2.4)); luzinha.visible = j.luzM > .02; palma();
}
function menina(dt) {
  const q = MENINA, alvo = j.men === 1 ? M_ESPERA : j.men === 7 ? M_MOITA : null; j.arT = Math.max(0, (j.arT || 0) - dt); j.mt = (j.mt || 0) + dt; q.anda = 0;
  if (j.soube && !j.men) j.men = 1;
  if (alvo) { const dx = alvo.x - q.p.x, dz = alvo.z - q.p.z, d = Math.hypot(dx, dz), v = Math.min(d, 4.2 * dt); if (d < .05) { j.men++; q.ang = virado(q.p, j.men === 2 ? POVO[0].p : CARRO); } else { q.p.x += dx / d * v; q.p.z += dz / d * v; q.p.y = altura(q.p.x, q.p.z); q.ang = Math.atan2(dx, dz); q.anda = 1; } q.g.o.position.x = q.p.x; q.g.o.position.z = q.p.z; }
  // se você passou direto pela moita, ela conta aqui como se some e como se é ouvido: é o que salva na volta
  if (j.men === 2 && !conversa && dist(q.p, P) < 3.3) { j.men = 3; q.ang = virado(q.p, P); const some = j.disse.meninasome ? [] : FALAS.some.slice(q.n ? 1 : 0); q.n++; j.disse.meninasome = 1; conversar([...some, ...FALAS.mostra], () => { j.men = 4; j.mt = 0; som.pegar(); }); }
  if (j.men === 4 && j.mt > EMP.devolve) { j.men = 4.5; conversar(FALAS.agora, () => { j.men = 5; dica(av('tenta')); }); }
  if (j.men === 6 && j.mt > 1.1) { j.men = 6.5; conversar(FALAS.nunca, () => { j.men = 7; j.sei.menina = 1; }); }
  // enquanto ela mostra, você fica por perto e ela não tira o olho de você
  if (j.men >= 3 && j.men < 7) { q.ang += giro(q.ang, virado(q.p, P)) * Math.min(1, dt * 5); const dx = P.x - q.p.x, dz = P.z - q.p.z, d = Math.hypot(dx, dz); if (d > 4.2) { P.x = q.p.x + dx / d * 4.2; P.z = q.p.z + dz / d * 4.2; } }
  if (j.men >= 3 && j.men < 7) for (const f of j.fila) f[1] += dt; // aviso guardado espera a cena acabar
  // a luz sobe do chão até a mão dela e o chão em volta perde a cor; ela devolve, e a cor volta. Na folha, a sua não volta
  if (j.men < 4) { j.luzM = q.baixa = q.concha = 0; luzinha.visible = false; }
  if (j.men >= 4 && j.emp < EMP.fim) { const a = j.emp; j.emp += dt; if (a < EMP.tira && j.emp >= EMP.tira) som.lume(1); if (a < EMP.devolve && j.emp >= EMP.devolve) som.lume(2); empresta(q.p.x, q.p.z, EMP.raio, rampa(j.emp, EMP.tira, EMP.tirou) * (1 - rampa(j.emp, EMP.devolve, EMP.devolveu)));
    const t = j.emp; q.baixa = rampa(t, 0, EMP.chao) * (1 - rampa(t, EMP.tira + .1, EMP.emPe)) + rampa(t, EMP.desce, EMP.devolve) * (1 - rampa(t, EMP.devolveu, EMP.fim)); q.concha = rampa(t, 0, .45) * (1 - rampa(t, EMP.devolveu, EMP.fim)); j.luzM = rampa(t, EMP.chao - .1, EMP.tirou - .3) * (1 - rampa(t, EMP.devolve, EMP.devolveu)); luzinha.visible = j.luzM > .02; }
  palma();
}
function palma() {
  const q = MENINA;
  if (luzinha.visible) { const os = q.g.modelo?.ossos, e = q.g.modelo && .09 / q.g.modelo.o.scale.x; if (os?.RightHand && os.LeftHand) { /* no meio da concha, em cima das duas palmas */ os.RightHand.updateWorldMatrix(true, false); os.LeftHand.updateWorldMatrix(true, false); luzinha.position.set(0, e, 0).applyMatrix4(os.RightHand.matrixWorld).add(tmp.set(0, e, 0).applyMatrix4(os.LeftHand.matrixWorld)).multiplyScalar(.5); tmp.copy(cam.position).sub(luzinha.position).normalize(); luzinha.position.addScaledVector(tmp, .05); } else { q.g.ante.updateWorldMatrix(true, false); luzinha.position.set(0, -.4, 0).applyMatrix4(q.g.ante.matrixWorld); } luzinha.position.y += .07; luzinha.scale.setScalar((.3 + Math.sin(j.t * 5.3) * .025 + Math.sin(j.t * 31) * .09 * j.arT) * j.luzM); /* o seu sopro só balança a luz dela */ luzinha.material.opacity = j.luzM; }
}
// sentada no banco de dia; deitada na rede de noite
function poeVo(deitada) { const g = gente.vo, c = VOVO.corpo; VOVO.deitada = deitada; g.banco.visible = !deitada; g.manta.visible = deitada && !c; g.saia.visible = !deitada; g.o.scale.setScalar(deitada ? .86 : 1); if (deitada) { g.o.position.copy(noChao(LARC, -2.5, .55)); g.o.position.y += c ? 1.02 : .86; g.o.rotation.set(-1.42, LARC.t, 0, 'YXZ'); } else { g.o.position.copy(noChao(LARC, -1.2, -1.15)); g.o.rotation.set(0, LARC.t + .42, 0, 'YXZ'); } }
const quem = (nome) => nome === VO ? VOVO : POVO.find((q) => q.nome === nome);
function mostra() {
  const c = conversa, [nome, txt, junto] = c.fila[0], d = $('dica'), b = document.createElement('b'), q = quem(nome); if (nome) { b.textContent = nome + ':'; d.replaceChildren(b, ' ' + txt); } else d.textContent = txt; dicaAte = 0; c.de = j.t; c.ate = j.t + 1.5 + txt.length * .055; if (q) q.fala = c.ate - .7; if (junto === 'tosse') { som.tosse(); VOVO.tosse = 1.1; j.costura = 0; } if (junto === 'costura') j.costura = 1; if (junto === 'monta') j.monta = 1.7;
  // com voz, a legenda espera a fala acabar. Sem voz, vale o tempo de leitura
  const vez = c.vez = {}, onde = () => { const o = nome === VOZ ? depois.RADIO.p : q?.g.o.position; return o ? [c.alto ? Math.min(dist(o, P), 4) : dist(o, P), lim(Math.sin(rumoDe(o)), -.8, .8)] : [0, 0]; };
  // linha sem nome é do narrador: tem voz também, sem lugar no mundo (soa de perto)
  voz.diz(nome || NARRADOR, txt, { radio: nome === VOZ, onde, dura: (s) => { if (conversa !== c || c.vez !== vez) return; c.ate = Math.max(c.ate, j.t + s); if (q) q.fala = j.t + s - .5; } });
}
function conversar(fila, fim, com, alto, firme) { escreve(''); conversa = { fila: [...fila], fim, com, alto, firme }; mostra(); }
function segue() { const c = conversa; c.fila.shift(); if (c.fila.length) return mostra(); escreve(''); c.fim?.(); }
// ---------- conversa com pergunta: você escolhe o que perguntar, e a primeira da lista é sempre a que anda com a busca ----------
const resta = (q) => PAPO[q.id].perguntas.filter((p) => !j.disse[q.id + p.id] && (!p.depois || j.disse[q.id + p.depois])); // o que ainda dá pra perguntar. depois: só aparece quando a resposta que puxa esse assunto já saiu
function pergunta(q) {
  const l = resta(q).slice(0, 3); if (!l.length) return;
  escolher('', [...l.map((p) => [p.p]), [TCHAU]], (n) => { const p = l[n]; if (!p) return; j.disse[q.id + p.id] = 1; conversar(p.r, () => respondeu(q, p), q); conversa.fica = !!p.obrigatoria; });
}
function respondeu(q, p) {
  if (p.obrigatoria) { j.sei[q.id] = 1; rumo.acende(LINHA.novo); }
  if (p.da === 'moringa' || p.da === 'marca') { som.pegar(); return dica(av(p.da), 3); } if (p.da === 'treino') { som.pegar(); return treino.comecar(); } if (p.da === 'pecas') { som.pegar(); j.pecas = 1; for (const q of PECAS) { q.tem = 0; q.o.visible = true; } return dica(av('pecasVai'), 7); } pergunta(q);
}
// quem ainda não te viu hoje te chama; se você passa direto, ele só cumprimenta
function chama(q) { const oi = q.n++ ? [] : PAPO[q.id].oi; if (!oi.length) return pergunta(q); conversar(oi, () => { if (dist(q.p, P) < q.raio) pergunta(q); }, q); conversa.perto = 1; }
function falar() { if (pausado) return; if (j.fase === 'abre') return abertura.passa(); if (conversa) { if (j.t - conversa.de > .35) segue(); return; } const q = j.perto; if (q && resta(q).length) chama(q); }
function agir() { if (j.escolhe || visao.pula()) return; if (podeAr()) return ar(); VILA.includes(j.fase) || DEPOIS.includes(j.fase) ? falar() : luta.poder(); }
// mouse: o esquerdo fala e bate; o direito usa o poder ou a ferramenta da vez
function esquerdo() { if (j.escolhe) return; if (j.treino === 1 && !conversa) return luta.bater(); if (j.men === 5 && podeAr()) ar(); else if (VILA.includes(j.fase) || DEPOIS.includes(j.fase)) falar(); else if (j.fase === 'volta') luta.bater(); else if (j.fase === 'folha') soprar(); }
// escolha de até quatro botões. O mouse continua preso: mexer nele (ou a rodinha) muda a marcada e o clique escolhe; no teclado, 1 a 4. No toque é só tocar
function escolher(pergunta, opcoes, fim) {
  escreve(pergunta); for (const k in tecla) tecla[k] = 0; dedo.x = dedo.y = 0; const E = $('escolha'), de = performance.now(); let s = 0, andou = 0, desceu = -1;
  // só vale o toque que começou na opção: o dedo que apertou Perguntar solta em cima da lista que acabou de abrir, e escolhia sozinho
  const bs = opcoes.map(([a, b], n) => { const e = document.createElement('button'), k = document.createElement('kbd'); k.className = 'tecla'; k.textContent = n + 1; e.append(k, ' ' + a); if (b) { const m = document.createElement('small'); m.textContent = b; e.append(m); } e.onpointerdown = () => { desceu = n; }; e.onclick = (v) => { if (desceu === n || !v.detail) j.escolhe?.(n); }; e.onpointerenter = (v) => { if (v.pointerType === 'mouse') { s = n; marca(); } }; return e; }), como = document.createElement('p');
  const marca = () => bs.forEach((e, n) => e.classList.toggle('sel', n === s)); como.className = 'tecla'; como.textContent = `Mexe o mouse e clica, ou aperta ${bs.length > 1 ? `1 a ${bs.length}` : '1'}.`; marca();
  j.escolhe = (n) => { if (!opcoes[n]) return; j.escolhe = null; E.hidden = true; document.body.classList.remove('escolhe'); escreve(''); if (!preso) travar(); $('c').focus(); fim(n); };
  j.roda = (d) => { s = (s + d + bs.length) % bs.length; marca(); }; j.mexe = (dx, dy) => { andou += Math.abs(dx) > Math.abs(dy) ? dx : dy; if (Math.abs(andou) > 46) { s = lim(s + Math.sign(andou), 0, bs.length - 1); andou = 0; marca(); } };
  j.confirma = () => { if (performance.now() - de > 350) j.escolhe?.(s); }; // o clique que passou a última fala não escolhe sem querer
  E.classList.toggle('lista', !opcoes.some((o) => o[1])); E.replaceChildren(...bs, como); E.hidden = false; document.body.classList.add('escolhe'); document.body.style.setProperty('--ea', E.offsetHeight + 'px');
}
function vila(dt) {
  if (j.fase === 'abre') return abertura.passo(dt);
  // na abertura ela chama e costura a sua manga: você chega perto e olha a mão dela
  { const on = j.fase === 'casa' && j.costura > 1.2; manga.k = mix(manga.k, on ? 1 : 0, Math.min(1, dt * 3)); manga.visible = manga.k > .01; if (manga.visible) { manga.position.y = MANGA.onde[1] - (1 - suave(manga.k)) * .45 + Math.sin(j.t * 23) * .0012; manga.pontos.forEach((p, i) => { p.visible = j.costura > 2.4 + (i + .5) * MANGA.cada; }); manga.costura(j.costura - 2.4); } }
  if (j.fase === 'casa' && j.costura) { const q = noChao(LARC, -.66, .3), v = gente.vo.o.position, k = Math.min(1, dt * 1.8); P.sentado = 1.1; P.x = mix(P.x, q.x, k); P.z = mix(P.z, q.z, k); if ((j.costura += dt) < 3.2) { P.yaw += giro(P.yaw, Math.atan2(-(v.x - P.x), -(v.z - P.z))) * k; P.pitch = mix(P.pitch, -.26, k); } }
  const f = j.fase; j.perto = null;
  if (conversa) { const q = conversa.com; if (q && !conversa.fica && dist(q.p, P) > q.raio + (conversa.perto ? 1 : 3)) escreve(''); else if (j.t > conversa.ate) segue(); }
  if (f === 'vila') {
    menina(dt); const mostrando = j.men >= 1 && j.men < 8;
    const debaixo = mundo.casas.some((c) => Math.hypot(...naCasa(P.x, P.z, c)) < 5); // de dentro de uma casa ninguém conversa com quem tá lá fora
    for (const q of POVO) { const d = debaixo ? 99 : dist(q.p, P); if (d < q.raio && !(q === MENINA && mostrando) && !(j.men >= 3 && j.men < 7)) { if (!j.perto) j.perto = q; if (!q.n && !conversa && !j.escolhe && j.treino !== 1) chama(q); } if (q.id === 'acaua' && d < 17 && !j.canto) { j.canto = 1; som.acaua(); } if (q.corpo && d < q.corpo + .3 && d > .01) { P.x += (P.x - q.p.x) / d * (q.corpo + .3 - d); P.z += (P.z - q.p.z) / d * (q.corpo + .3 - d); } }
    { const dx = P.x - ALDEIA.x, dz = P.z - ALDEIA.z, d = Math.hypot(dx, dz), R = 24.5; if (d > R) { P.x = ALDEIA.x + dx / d * R; P.z = ALDEIA.z + dz / d * R; if (!$('dica').textContent) dica(av(j.soube ? 'longe2' : 'longe'), 2.5); } }
    // perguntou pros três: ninguém tem. Só então a menina te chama
    // as peças do corta-pavio: chegou perto, pegou. Com as três, o Ferreiro monta e o treino começa
    if (j.pecas === 1) { for (const q of PECAS) { if (q.tem) continue; q.h.material.opacity = .55 + Math.sin(j.t * 3.2) * .25; if (dist(q.p, P) < 1.5 && !conversa && !j.escolhe) { q.tem = 1; q.o.visible = false; som.pegar(); dica(faltaPeca().length ? PECA[q.id][1] : PECA[q.id][1] + ' ' + av('pecasTodas'), 6); } }
      if (!faltaPeca().length && dist(POVO[0].p, P) < 3.2 && !conversa && !j.escolhe) { j.pecas = 2; conversar(MONTOU, () => treino.comecar()); } }
    if (j.monta > 0) { const a = j.monta; j.monta -= dt; if (Math.floor(a / .5) !== Math.floor(j.monta / .5)) som.martelo(2); }
    if (!j.soube && j.sei.oleira && j.sei.ferreiro && j.sei.acaua && j.treino !== 1 && j.pecas !== 1 && !conversa && !j.escolhe) j.soube = 1;
    // no fim da tarde o Acauã canta o aviso do telhado pra vila toda: ninguém entra na noite sem saber da Vigília
    if (j.men >= 7 && !j.gritou && !conversa) { j.gritou = 1; som.acaua(); conversar(FALAS.grita, null, null, true); }
    if (j.soube && j.men < 7 && !conversa && dist(LARC, P) < 3.7 && !$('dica').textContent) dica(av('menina'), 2.5);
    if (j.soube && j.men >= 7 && !conversa && dist(LARC, P) < 3.7) { j.fase = 'noite'; j.tf = 0; j.cena = 0; P.anda = P.corre = 0; $('preto').classList.add('on'); }
  }
  if (f === 'noite') {
    j.tf += dt;
    if (j.cena === 0 && j.tf > .75) { j.cena = 1; j.h = 1.18; poeVo(true); j.perto = null; const q = noChao(LARC, -.95, .3), r = noChao(LARC, -2.55, -.35); P.x = q.x; P.z = q.z; P.yaw = Math.atan2(-(r.x - q.x), -(r.z - q.z)); P.pitch = -.3; P.esc = false; P.sentado = 1; }
    if (j.cena === 1 && j.tf > 1.6) { j.cena = 2; $('preto').classList.remove('on'); conversar(FALAS.noite, () => { j.cena = 3; j.tf = 0; }); }
    // ela dorme; a respiração engasga, para, e volta curta
    if (j.cena === 3 && j.tf > 3.2) { j.cena = 4; VOVO.falha = 1; som.engasgo(); conversar(FALAS.falha, () => vem(5)); }
    if (j.cena === 5 && j.tf > .7) { j.cena = 6; escolher(...ESCOLHA.sair, (n) => { if (n) $('preto').classList.add('on'); vem(n ? 7 : 9); }); }
    // esperar o dia clarear: a tela escurece, volta, e ela para de respirar de novo
    if (j.cena === 7 && j.tf > 1.6) { j.cena = 8; j.esperou = 1; $('preto').classList.remove('on'); VOVO.falha = 1; som.engasgo(); conversar(FALAS.espera, () => { j.cena = 8.5; escolher(...ESCOLHA.sair2, () => vem(9)); }); }
    // na porta, com o corta-pavio na mão: a primeira lembrança
    if (j.cena === 9) { j.cena = 10; $('preto').classList.add('on'); }
    if (j.cena === 10 && j.tf > .6) { j.cena = 11; j.tf = 0; P.sentado = 0; const a = noChao(LARC, 0, 3.3); P.x = a.x; P.z = a.z; P.yaw = Math.atan2(-(SAIDA.x - a.x), -(SAIDA.z - a.z)); P.pitch = -.03; $('preto').classList.remove('on'); }
    if (j.cena === 11 && j.tf > .8) { j.cena = 12; primeira(saiDeCasa); }
  }
}
const vem = (cena) => { j.cena = cena; j.tf = 0; };
// a primeira lembrança é de graça: ela diz quem é quem e já muda o jeito de jogar
function primeira(fim) { const l = ['ferreiro', 'vo', 'menina']; escolher(ESCOLHA.primeira, l.map((id) => lembrancas.texto(id, true)), (n) => { lembrancas.aprende(l[n]); lembra(l[n], fim); }); }
// quem te ensinou aparece, feito de lume (visao.js), e a legenda diz de onde veio
function lembra(id, fim) { const q = POVO.find((o) => o.id === id); dica(LEMBRANCA[id].lembra, VISAO.dura); visao.mostra(id, q ? { o: q.g.o, p: q.p, antes: () => { q.anda = id === 'menina' ? 1 : 0; q.fala = 0; }, depois: () => { q.anda = 0; } } : { o: gente.vo.o, pitch: -.24, antes: () => { VOVO.era = VOVO.deitada; poeVo(false); }, depois: () => poeVo(VOVO.era) }, fim); }
// num lugar de descanso, com lume que chega: devolve pra terra e escolhe o que aprender. Devolve true se abriu a escolha
function devolve() {
  if (j.lume < lembrancas.custo()) return false; const l = lembrancas.opcoes(); if (!l.length) return false;
  j.avisou.lume2 = 1; j.fila = j.fila.filter((q) => q[4] !== 'lume2'); /* a escolha já explica */ escolher(ESCOLHA.mais, l.map((id) => lembrancas.texto(id)), (n) => { lembrancas.aprende(l[n], true); luta.enche(); lembra(l[n], () => { if (!devolve()) dica(av('descansou'), 3); }); }); return true;
}
// a menina de corpo 3D: agachada na moita até alguém chegar, o rabo sempre em pé dizendo onde ela tá, e a luz na palma virada pra cima
function corpoMenina(q, dt, fala, luz) {
  const M = q.g.modelo, a = Math.max(1 - q.sobe, q.baixa || 0), t = j.t, viva = fala || q.anda ? 1 : 0; M.o.position.y = -.26 * a;
  if (a > .01) { for (const [s, l] of [['Left', 1], ['Right', -1]]) { M.posa(s + 'UpLeg', a, [['x', -1.75], ['z', (.28 + .4 * (q.baixa || 0)) * l]]); M.posa(s + 'Leg', a, [['x', 2.05]]); M.posa(s + 'Foot', a, [['x', -.35]]); } M.dobra('Spine', 'x', .3 * a); M.dobra('Neck', 'x', -.25 * a); }
  M.ossos.Rabo1?.scale.setScalar(1 + .4 * (1 - q.sobe)); // agachada, o rabo cresce um pouco: é ele que aparece por cima da moita
  for (let i = 1; i < 8; i++) M.posa('Rabo' + i, 1, [['z', Math.sin(t * (viva ? 6.5 : 2.2) - i * .55) * (viva ? .1 : .07)], ['x', Math.sin(t * 1.7 - i * .7) * .03]]); // o clipe não mexe no rabo: tem que partir do repouso a cada quadro, senão a dobra soma e ele amassa
  // as duas mãos em concha: embaixo tocam o chão, em cima seguram a luz na frente do peito. As duas vão juntas, sempre
  const c = Math.max(luz, q.concha || 0); if (c > .01) { const b = q.baixa || 0, v = Math.sin(t * 2.1) * .006 * (1 - b), y = mix(.68, EMP.desceMao, b) + v, z = mix(.27, .42, b), ab = mix(.055, .1, b); for (const [s, l] of [['Right', -1], ['Left', 1]]) { M.mao(s, [ab * l, y, z], [.75, -.6, -.3], c, -l * Math.PI * .85 * c * (1 - b * .75)); M.dobra(s + 'Hand', 'x', -.45 * c * (1 - b)); } }
}
// (ideia da IA, sem o sim do Juan) a vila não espera você: de vez em quando a Oleira larga o banco, vai até o Ferreiro levar um pote, os dois conversam, e ela volta
const VISITA = { espera: [7, 16], vel: 1.15, para: 1.55, conversa: 6.5, longe: 5.5, turno: 1.9 }; // de quantos em quantos segundos ela vai, o passo (m/s), a que distância dele para, quanto dura a prosa, o quão longe você precisa estar pra ela sair, e de quanto em quanto tempo troca quem fala
function passeia(dt) {
  const o = POVO[3], f = POVO[0]; o.casa ||= o.p.clone(); o.angC ??= o.ang; if (j.fase !== 'vila') { if (o.v) voltaJa(); return; }
  const v = o.v ||= { e: 'casa', t: VISITA.espera[0], preso: 0 }, acabou = !!o.n && !resta(o).length, dp = dist(o.p, P), livre = !conversa && !j.escolhe && j.treino !== 1 && !(j.monta > 0) && dp > (acabou ? 1.3 : o.raio + .8); o.anda = 0; f.visita = 0;
  if (v.e === 'casa') { if (livre && dp > (acabou ? 2.2 : VISITA.longe)) v.t -= dt; if (v.t <= 0) { v.e = 'vai'; v.preso = 0; } return; }
  if (!livre) return; // você chegou: ela para onde tá e te atende
  const passo = (a, perto) => { const dx = a.x - o.p.x, dz = a.z - o.p.z, d = Math.hypot(dx, dz); if (d <= perto) return true; const al = Math.atan2(dx, dz), ve = Math.min(d / dt, VISITA.vel); o.ang += giro(o.ang, al) * Math.min(1, dt * 6); const q = { x: o.p.x + dx / d * ve * dt, z: o.p.z + dz / d * ve * dt, ang: al }, x = o.p.x, z = o.p.z; empurra(q, .3, 0); o.p.x = q.x; o.p.z = q.z; o.p.y = altura(q.x, q.z); o.anda = 1; if (Math.hypot(q.x - x, q.z - z) < ve * dt * .35) v.preso += dt; return v.preso > 1.2; };
  if (v.e === 'vai') { if (passo(f.p, VISITA.para)) { v.e = 'prosa'; v.t = VISITA.conversa; } }
  else if (v.e === 'prosa') { o.ang += giro(o.ang, virado(o.p, f.p)) * Math.min(1, dt * 5); f.visita = 1; v.t -= dt; const vez = Math.floor(v.t / VISITA.turno) % 2 ? o : f; vez.papo = j.t + .2; if (v.t <= 0) { v.e = 'volta'; v.preso = 0; } }
  else if (passo(o.casa, .06)) { o.p.copy(o.casa); o.ang = o.angC; v.e = 'casa'; v.t = VISITA.espera[0] + Math.random() * (VISITA.espera[1] - VISITA.espera[0]); }
}
// (ideia da IA, sem o sim do Juan) a menina te espia da moita e some quando você olha; o Acauã é vigia: varre a estrada do telhado e de vez em quando para em você
const ESPIA = { longe: [4.8, 24], mira: .42, sobe: .9, flagra: .4, some: 2.6 }; // entre que distâncias ela espia (m), quão no meio da tela ela tem que estar pra ser flagrada (rad), quanto espera pra subir, quanto você vê antes de ela sumir e quanto fica escondida (s)
const RONDAR = { varre: 6.5, fixa: 3.6, giro: .75, vel: .55 }; // segundos varrendo a estrada, segundos te encarando, até onde gira (rad) e a pressa
function espreita(dt) {
  const m = MENINA, a = POVO[1], vila = j.fase === 'vila', dm = dist(m.p, P);
  if (!vila || j.men || m.n || conversa || dm < ESPIA.longe[0] || dm > ESPIA.longe[1]) { m.espia = 0; m.eT = ESPIA.sobe; }
  else { const vendo = Math.abs(rumoDe(m.p)) < ESPIA.mira; if (m.espia) { m.eT = vendo ? m.eT - dt : ESPIA.flagra; if (m.eT <= 0) { m.espia = 0; m.eT = ESPIA.some; if (dm < 14) som.folhagem(); } } else { m.eT -= dt; if (m.eT <= 0 && !vendo) { m.espia = 1; m.eT = ESPIA.flagra; } } }
  a.rT = ((a.rT || 0) + dt) % (RONDAR.varre + RONDAR.fixa); a.fita = vila && a.rT > RONDAR.varre ? 1 : 0; a.varre = mix(a.varre || 0, vila && !a.fita && dist(a.p, P) > a.raio + 1.5 && j.t > a.fala ? Math.sin(j.t * RONDAR.vel) * RONDAR.giro : 0, Math.min(1, dt * 2));
}
function voltaJa() { const o = POVO[3]; if (!o.casa) return; o.p.copy(o.casa); o.ang = o.angC; o.v = null; o.anda = 0; o.g.o.position.copy(o.p); POVO[0].visita = 0; }
// quem mexe: respira, olha pra você quando perto, bate o martelo, balança o rabo
function mexeGente(dt) {
  passeia(dt); espreita(dt);
  const dia = ['abre', 'casa', 'vila'].includes(j.fase), L = (a, b, v) => mix(a, b, Math.min(1, dt * v));
  for (const q of POVO) {
    const { g } = q, d = dist(q.p, cam.position), veio = q === MENINA && j.aula > 0 || j.visao === q.id; g.o.visible = dia || veio; if (!g.o.visible) continue; const com = d < q.raio + 1.5 && j.visao !== q.id, fala = j.t < q.fala || j.t < (q.papo || 0) ? 1 : 0, prosa = q.id === 'ferreiro' && q.visita && !com; q.olha = L(q.olha, com || prosa || q.espia || q.fita ? 1 : 0, 4); if (q.id === 'oleira') g.o.position.copy(q.p);
    const al = virado(q.p, prosa ? POVO[3].p : P), a = q.id === 'ferreiro' ? q.ang + giro(q.ang, al) * q.olha : q.ang + lim(giro(q.ang, al), -.9, .9) * q.olha + (q.varre || 0); g.o.rotation.y = a; g.b.scale.y = g.b.scale.x * (1 + Math.sin(j.t * 1.9 + q.raio) * .008);
    g.cab.rotation.x = Math.sin(j.t * 9) * .07 * fala + (q.id === 'acaua' ? .42 * q.olha : q.id === 'ferreiro' ? .35 * (1 - q.olha) : -.12 * q.olha); g.cab.rotation.z = Math.sin(j.t * .8 + q.raio) * .05 + (q.id === 'acaua' ? Math.round(Math.sin(j.t * .7) * 1.4) * .22 * (1 - fala) : 0);
    q.pT = (q.pT ?? 1 + q.raio) - dt; if (q.pT < -.14) q.pT = 2 + Math.random() * 3.5; g.pisca(q.pT < 0 ? 1 : 0); g.modelo?.pisca(q.pT < 0 ? 1 : 0); g.boca(fala ? .2 + Math.abs(Math.sin(j.t * 11 + q.raio)) * .8 : 0);
    if (q.id === 'ferreiro') { const k = (j.t * 1.15) % 1, bate = k < .7 ? suave(k / .7) : 1 - suave((k - .7) / .3), w = 1 - q.olha; if (w > .6 && k < (q.k || 0) && d < 26) som.martelo(d); q.k = k; g.braco.rotation.x = -(.5 + bate * 1.1) * w - (fala ? .5 + Math.sin(j.t * 5) * .16 : .1) * q.olha; g.ante.rotation.x = -.9 * w - .7 * q.olha; g.outro.rotation.x = -.7 * w; }
    if (q.id === 'oleira') { const k = Math.sin(j.t * 2.3) * (1 - fala); g.braco.rotation.x = -.42 + k * .07; g.outro.rotation.x = -.42 - k * .07; g.ante.rotation.z = -.42 + k * .06; }
    g.modelo?.passo(q.anda ? dt * 2 : dt, q.anda ? 'anda' : fala ? 'fala' : 'parado');
    // os modelos trabalham: o corpo sai da animação de parado e vai pra pose do ofício, osso por osso (como as POSES do caçador); perto do jogador, volta pra animação
    if (q.id === 'ferreiro' && g.modelo) { const w = 1 - q.olha, k = (j.t * 1.15) % 1, bate = k < .7 ? suave(k / .7) : 1 - suave((k - .7) / .3); // bate o martelo no mesmo compasso do som
      // o martelo cai no ombro do sino que tá na pedra (meio metro na frente dele) e a mão esquerda segura a boca do sino: medido, não no olho. A esquerda acompanha o tronco pra não sair do lugar
      g.modelo.oficio(w, { Spine: [['x', .12]], Spine1: [['x', .2 + (1 - bate) * .18]], Neck: [['x', .2]], RightArm: [['z', 1.37], ['x', -(.5 + bate * .45)], ['y', .45 * (1 - bate)]], RightForeArm: [['x', -(1 + bate * .5)]], RightHand: [['x', -.7 * bate]], LeftArm: [['z', -1.37], ['x', -(.6 - bate * .18)]], LeftForeArm: [['x', -.75], ['y', -.6]] });
      q.fl = L(q.fl ?? 0, fala ? 1 : 0, 6); if (q.fl > .01) { g.modelo.posa('RightShoulder', q.fl, []); g.modelo.posa('RightArm', q.fl, [['z', 1.4], ['x', -.1]]); g.modelo.posa('RightForeArm', q.fl, [['x', -(.25 + Math.sin(j.t * 1.3) * .04)]]); g.modelo.posa('RightHand', q.fl, []); } } // falando, o braço do martelo fica caído: a animação de fala gesticula com essa mão, e ele ficava de martelo erguido na cara de quem ouve
    if (q.id === 'acaua' && g.modelo) { q.tomba = L(q.tomba ?? 0, Math.round(Math.sin(j.t * .7) * 1.4) * .3 * (1 - fala), 16); g.modelo.dobra('Neck', 'x', .3 * q.olha); g.modelo.dobra('Head', 'x', .28 * q.olha); g.modelo.dobra('Head', 'z', q.tomba); } // do telhado, ele baixa a cabeça pra olhar quem chega; calado, tomba a cabeça de lado num tranco, como pássaro (o boneco de código já fazia)
    if (q.id === 'oleira' && g.modelo) { q.trab = L(q.trab ?? 1, fala || q.v && q.v.e !== 'casa' ? 0 : 1, 5); const k = Math.sin(j.t * 2.3); // segura o pote na palma e alisa com a outra mão; quando fala, solta o gesto, mas não o pote
      const pose = { Spine1: [['x', .1 + Math.sin(j.t * 1.1) * .015]], Neck: [['x', .3 * (1 - q.olha)]], LeftArm: [['z', -1.32], ['x', -.35]], LeftForeArm: [['x', -1.15], ['y', -.35]], LeftHand: [['z', -1.3]], RightArm: [['z', 1.32], ['x', -(.45 + k * .04)]], RightForeArm: [['x', -(1.4 - k * .16)], ['y', .97]] }; // a ponta da mão direita fica na barriga do pote e sobe e desce uns 6 cm (medido: antes ela alisava o ar, a 30 cm do pote)
      g.modelo.oficio(q.trab, pose); if (q.trab < 1) { const u = 1 - q.trab; pose.LeftArm = [['z', -1.32], ['x', -.35 + .3 * u]]; pose.LeftForeArm = [['x', -1.15 + .5 * u], ['y', -.35]]; for (const n of ['LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand']) g.modelo.posa(n, 1, pose[n] || []); } } // falando, o braço esquerdo continua com o pote (sem isso a mão descia e o pote sumia dentro da saia); o braço abaixa um pouco porque, falando, o peito dela fica mais pra trás e o pote subia pro ombro
    if (q.id === 'menina') { const fora = j.men >= 1 && j.men < 8 || veio, luz = j.luzM || 0; q.sobe = L(q.sobe, com || q.n || fora ? 1 : q.espia ? .85 : 0, q.espia ? 3.5 : 8); g.o.position.y = q.p.y - (g.modelo ? 0 : .5) * (1 - q.sobe) + (q.anda ? Math.abs(Math.sin(j.t * 10)) * .07 : 0); g.rabo.rotation.z = -.42 + Math.sin(j.t * (fala || q.anda ? 7 : 2.4)) * .2; g.braco.rotation.z = (.12 + fala * (.9 + Math.sin(j.t * 8) * .2)) * (1 - luz); g.braco.rotation.x = -.95 * luz; g.ante.rotation.x = mix(-.35, -1.15, luz); if (g.modelo) corpoMenina(q, dt, fala, luz); }
    // boca e olho por último, com o corpo já no lugar: quem tá perto olha no seu olho; quem trabalha olha o serviço
    if (g.modelo) { q.ab = L(q.ab ?? 0, fala ? .12 + Math.abs(Math.sin(j.t * 10.1 + q.raio) * Math.sin(j.t * 3.3 + q.raio)) * .8 : 0, 18); g.modelo.boca(q.ab); g.modelo.olha(prosa ? tmp.copy(POVO[3].p).setY(POVO[3].p.y + 1.45) : q.olha > .3 ? cam.position : null, dt); }
  }
  const v = gente.vo, perto = dist(LARC, cam.position) < 13 || j.visao === 'vo'; v.o.visible = perto; if (!perto) return;
  VOVO.folego += dt * (VOVO.falha ? (VOVO.falha += dt) < 3.4 ? .15 : 2.6 : VOVO.deitada ? 1.5 : 1.7); const r = Math.sin(VOVO.folego * 1.6), fala = j.t < VOVO.fala ? 1 : 0; v.b.scale.set(1 + r * .012, 1 + r * .02, 1 + r * .03); // ela olha pra você: a cabeça sobe e vira pro seu lado quando você tá perto (na costura, olha pra agulha)
  const cos = j.fase === 'casa' && j.costura || j.visao === 'vo', dv = dist(v.o.position, P), ve = !VOVO.deitada && !cos && dv < 5, lado = ve ? Math.max(-.75, Math.min(.75, giro(v.o.rotation.y, Math.atan2(P.x - v.o.position.x, P.z - v.o.position.z)))) : 0, sobe = VOVO.deitada ? -.3 : ve ? -.2 - Math.max(0, 2.2 - dv) * .08 : .28, k = Math.min(1, dt * 3.5);
  // o corpo 3D (avo.js) faz tudo isso sozinho: aqui só vai o que ela tá fazendo
  if (VOVO.corpo) { VOVO.pT = (VOVO.pT ?? 2) - dt; if (VOVO.pT < -.16) VOVO.pT = 2.2 + Math.random() * 3; VOVO.tosse = Math.max(0, (VOVO.tosse || 0) - dt); v.b.scale.set(1, 1, 1); respiraVo(r); const dorme = VOVO.deitada && (['quieto', 'radio', 'manha', 'fim'].includes(j.fase) || VOVO.falha && VOVO.falha < 3.4 || j.fase === 'noite' && j.cena >= 3);
    return VOVO.corpo.passo(dt, { deitada: VOVO.deitada, cuia: VOVO.cuia || 0, gole: VOVO.gole || 0, cuiaP: VOVO.cuiaP, costura: !!cos, fala, tosse: Math.min(1, VOVO.tosse * 1.6), ar: VOVO.falha && VOVO.falha < 3.4 ? r * .25 : r * (VOVO.falha ? 1.5 : 1), dorme, pisca: VOVO.pT < 0 ? 1 : 0, boca: fala ? .12 + Math.abs(Math.sin(j.t * 9.3) * Math.sin(j.t * 3.1 + 1)) * .75 : 0, alvo: VOVO.deitada || dv < 7 && (!cos || fala || conversa?.fila[0]?.[0] === EU) ? cam.position : null }); } // costurando, ela olha a agulha; quando fala com você ou te ouve, levanta o olho
  VOVO.ox ??= .28; VOVO.oy ??= 0; VOVO.ox += (sobe - VOVO.ox) * k; VOVO.oy += (lado - VOVO.oy) * k; v.cab.rotation.x = VOVO.ox + Math.sin(j.t * 7) * .04 * fala + r * .02; v.cab.rotation.y = VOVO.oy; v.cab.rotation.z = Math.sin(j.t * .6) * .04;
  // pisca de vez em quando; de olho fechado quando dorme ou quando a respiração falha. A boca abre com a fala
  VOVO.pT = (VOVO.pT ?? 2) - dt; if (VOVO.pT < -.16) VOVO.pT = 2.2 + Math.random() * 3; const dorme = VOVO.deitada && (['quieto', 'radio', 'manha', 'fim'].includes(j.fase) || VOVO.falha && VOVO.falha < 3.4); v.pisca(dorme || VOVO.pT < 0 ? 1 : cos ? .35 : 0); v.boca(fala ? .25 + Math.abs(Math.sin(j.t * 10.5)) * .75 : VOVO.tosse ? 1 : 0);
  // a agulha: só na costura, com a pata indo e vindo
  v.agulha.visible = !!cos; v.mao.position.y = .6 + (cos ? .05 + Math.sin(j.t * 2.6) * .035 + Math.sin(j.t * 23) * .004 : 0); v.mao.position.z = .42 + (cos ? .05 : 0); VOVO.tosse = Math.max(0, (VOVO.tosse || 0) - dt); if (VOVO.tosse) { const u = Math.abs(Math.sin(VOVO.tosse * 11)) * Math.min(1, VOVO.tosse * 2); v.cab.rotation.x += u * .3; v.b.scale.y -= u * .03; } if (j.fase === 'casa' && j.costura) { v.cab.rotation.x += .2; v.b.rotation.z = Math.sin(j.t * 23) * .006; } else v.b.rotation.z = 0;
  respiraVo(r);
}
function respiraVo(r) { if (VOVO.deitada && ['noite', 'remedio', 'bebe', 'quieto', 'conta'].includes(j.fase) && r > .9 && !VOVO.ar && !(VOVO.falha && VOVO.falha < 3.4)) { VOVO.ar = 1; som.folego(VOVO.falha ? .8 : 1.1); } if (r < 0) VOVO.ar = 0; }

// casas: piso, parede e porta (igual ao jogo)
const naCasa = (x, z, c) => { const dx = x - c.x, dz = z - c.z, s = Math.sin(c.t), k = Math.cos(c.t); return [(dx * k - dz * s) / 1.12, (dx * s + dz * k) / .92]; };
const pisoEm = (x, z) => { for (const c of mundo.casas) { const [a, b] = naCasa(x, z, c); if (a * a + b * b < 49) return altura(c.x, c.z) + .22; } return altura(x, z); };
// lado da tela acende de onde vem o perigo que você não tá vendo
function ladoDe(p, i, forca, mau) { const a = rumoDe(p), meio = Math.atan(meiaAlt * cam.aspect); if (Math.abs(a) < meio * .92) return; const L = LADOS[i % LADOS.length], tras = Math.abs(a) > 2.3; L.k = Math.max(L.k, forca); L.e.classList.toggle('mau', !!mau); L.e.style.left = tras ? `${50 + Math.sin(a) * 45}%` : a > 0 ? '100%' : '0%'; L.e.style.top = tras ? '104%' : '50%'; L.e.style.rotate = tras ? '90deg' : '0deg'; }
const impacto = criarImpacto(j), giroBase = new T.Euler(0, 0, 0, 'YXZ'); // giroBase: pra onde a câmera olha, antes do tremor
// vaga-lume: nuvens paradas fora do caminho e longe do chão cinza (lá nada vive). Quem sai da trilha pra buscar volta mais forte
const lembrancas = criarLembrancas({ cena, cam, tx, j, P, dist, onde: [[13, -20], [7, -30], [-9, -13], [18, -33], [25, -37], [2, -14], [-7, -37], [12, -7]].map(([x, z]) => longeDeTudo(x, z, 1)) });
const naMao = criarNaMao({ mao, mats, tx, cer: mundo.mat.cer });
const luta = criarLuta({ usouNaMao: (n) => naMao.usa(n), pulaVisao: () => visao.pula(), poeiraT: nevoaT, impacto, lembrancas, av, segura: () => !!tecla.esq, cena, cam, tx, mats, mundo, j, P, N, cacs, dica, lembrar, noDedo, rumoDe, giro, dist, empurra: (...a) => empurra(...a), paredes: () => paredes(), vai: (...a) => vai(...a), atras: (k) => atras(k), longeDeTudo, pego: (k) => pego(k), soprar: () => soprar(), espalha: (...a) => espalha(...a), ladoDe, aoDescansar: () => { chefe.descansou(); return devolve(); } });
const chefe = criarChefe({ cena, K: chefeK, impacto, av, conversar, tx, mundo, j, P, N, luta, dica, rumoDe, giro, dist, empurra: (...a) => empurra(...a), vai: (...a) => vai(...a), atras: (k) => atras(k), ladoDe });
// o que tá na tua mão se desenha numa faixa só dela, na frente do mundo: mascarado colado em você não passa por cima da folha nem da lâmina, e ela não some dentro da parede.
// Na hora de colher não vale: ali a mão entra no meio das folhas do pé. Repete quando os modelos chegam, que eles trocam as peças
const naFrente = () => cam.traverse((m) => { if (!m.isMesh) return; m.onBeforeRender = () => { if (j.fase !== 'vira') r.getContext().depthRange(0, .1); }; m.onAfterRender = () => r.getContext().depthRange(0, 1); });
naFrente(); luta.lamina.pronta.then(naFrente); planta.pronta.then(naFrente);
const visao = criarVisao({ cena, tx, j, P, pisoEm: (x, z) => pisoEm(x, z), giro });
const LARGOU = ['bebe', 'quieto', 'radio', 'conta', 'manha', 'fim']; // daqui em diante o cachimbo tá emborcado: vira no escuro, antes de ela beber
const fumo = criarFumo({ cena, mundo, tx, noChao, casa: LARC }); // a roça de fumo da vó, o varal e o cachimbo
const semente = criarSemente({ cena, cam, mats, tx, P, FOLHA }); // a semente que ele planta no lugar da folha
const depois = criarDepois({ semente,  cena, mundo, tx, j, P, N, cacs, luz: luzFolha, mao, FOLHA, LARC, noChao, naCasa, VOVO, vo: gente.vo, poeVo, tecla, dica, conversar, escolher, av, acabar: () => acabar(), camera: cam, mats, poeiraT: nevoaT });
const PEDRA = V(0, 0, 0);
// por onde sai fumaça: a ponta do telhado de cada casa, onde a palha deixa vazar (menos a do vigia, que tem o posto em cima) e a chaminé da forja. [x, y, z, raio da boca, tamanho]
const SAIDAS = mundo.casas.slice(1).map((c, i) => [c.x, altura(c.x, c.z) + [8.7, 10.2, 9.4, 8.9][i], c.z, .4]);
// o pião do Ferreiro fica no chão batido na frente da casa dele, longe da fogueira
{ const f = POVO[0].p, o = POVO[3].p, fj = lote(-4.5, 7), fo = { x: o.x - o.lado.x * 2.9, z: o.z - o.lado.z * 2.9 };
  const th = Math.atan2(f.z - fj.z, -(f.x - fj.x)); SAIDAS.push([fj.x, altura(fj.x, fj.z) + 4.25, fj.z, .08, .55]); criarOficios({ cena, mundo, tx, casa: CASA_FE, forja: { x: fj.x, z: fj.z, ang: th }, oleira: { ...fo, ang: Math.atan2(o.lado.z, -o.lado.x) } });
  const pd = { x: fj.x - 2.5 * Math.cos(th) + .25 * Math.sin(th), z: fj.z + 2.5 * Math.sin(th) + .25 * Math.cos(th) }, dp = Math.hypot(pd.x - f.x, pd.z - f.z) || 1, dx = (pd.x - f.x) / dp, dz = (pd.z - f.z) / dp; PEDRA.set(f.x + dx * .5, altura(f.x, f.z) + .88, f.z + dz * .5); // onde o martelo cai: no sino, meio metro na frente dele
  POVO[0].ang = virado(f, { x: fj.x - 2.5 * Math.cos(th) + .25 * Math.sin(th), z: fj.z + 2.5 * Math.sin(th) + .25 * Math.cos(th) }); } // o Ferreiro trabalha virado pra pedra de bater, que fica a meio metro dele: é onde o martelo cai
const vida = criarVida({ cena, saidas: SAIDAS, ipes: mundo.ipes, pedra: PEDRA, casas: mundo.casas }); // fumaça nas casas, pássaros no fim da tarde e pétala caindo dos ipês (vida.js)
// ---------- (pedido do Juan) "ele tem que montar sua arma": as três peças do corta-pavio ficam pela vila, cada uma numa esteirinha com um brilho. Quem vai usar é que busca ----------
const PECAS = (() => { const lugar = (x, z) => { const q = longeDeTudo(x, z, .7); return V(q.x, altura(q.x, q.z), q.z); }, un = (dx, dz) => { const d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d]; };
  const [nx, nz] = un(CASA.x - LARC.x, CASA.z - LARC.z), o = POVO[3].p, c0 = mundo.casas[0], [mx, mz] = un(ALDEIA.x - c0.x, ALDEIA.z - c0.z);
  const faz = (id, p, monta) => { const g = new T.Group(); g.position.copy(p); const est = new T.Mesh(new T.CylinderGeometry(.34, .36, .03, 18), new T.MeshLambertMaterial({ map: tx.trama })); est.position.y = .02; est.receiveShadow = true; g.add(est); monta(g);
    const h = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: 0xffc46a, blending: T.AdditiveBlending, depthWrite: false, opacity: .7 })); h.position.y = .5; h.scale.setScalar(1.5); g.add(h); g.visible = false; cena.add(g); return { id, nome: PECA[id][0], p, o: g, h, tem: 0 }; };
  return [
    faz('cabo', lugar(CASA.x + nx * 1.3 - nz * 2.6, CASA.z + nz * 1.3 + nx * 2.6), (g) => { const m = new T.Mesh(new T.CylinderGeometry(.02, .027, .95, 8), mundo.mat.madeira); m.rotation.z = 1.45; m.position.y = .09; m.castShadow = true; g.add(m); }),
    faz('olho', lugar(o.x + o.lado.x * 1.5 - o.lado.z * 1.4, o.z + o.lado.z * 1.5 + o.lado.x * 1.4), (g) => { const b = new T.Mesh(new T.CylinderGeometry(.1, .065, .05, 14), mundo.mat.cer); b.position.y = .06; g.add(b); const m = new T.Mesh(new T.SphereGeometry(.05, 14, 10), new T.MeshStandardMaterial({ color: 0xe8f4ff, emissive: 0x9fd0ff, emissiveIntensity: .9, roughness: .2 })); m.position.y = .12; g.add(m); }),
    faz('corda', lugar(c0.x + mx * 8.8, c0.z + mz * 8.8), (g) => { for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.TorusGeometry(.13 - i * .008, .02, 6, 18), mats.corda); m.rotation.x = Math.PI / 2; m.position.y = .055 + i * .036; g.add(m); } }),
  ]; })(), faltaPeca = () => PECAS.filter((q) => !q.tem), pecaPerto = () => faltaPeca().sort((a, b) => dist(a.p, P) - dist(b.p, P))[0];
const vestidos = []; if (!location.hash.includes('bonecos')) { for (const q of POVO) vestidos.push(vestir(q.g, MODELOS[q.id])); vestidos.push(vestir(gente.vo, MODELOS.vo).then((ok) => { if (!ok) return; VOVO.corpo = corpoDaAvo(gente.vo, tx); poeVo(VOVO.deitada); })); } // modelo pronto no lugar do boneco de código, pra quem tiver um em modelos/ (ver modelo.js). Com #bonecos no fim do link, ficam os bonecos de código: é pra comparar os dois jeitos no mesmo aparelho
const treino = criarTreino({ cena, mundo, tx, j, P, luta, impacto, dica, lembrar, av, dist, onde: longeDeTudo(-30, 2.6, 1.5), falando: () => !!conversa,
  diz: (txt, s) => { const q = POVO[0], b = document.createElement('b'); dica(txt, s); b.textContent = q.nome + ':'; $('dica').replaceChildren(b, ' ' + txt); q.fala = j.t + s - .6; }, // o Ferreiro fala sem parar o treino
  fim: (apagou) => { conversar(apagou ? TREINO.cantou : TREINO.chega, () => { som.pegar(); rumo.acende(LINHA.novo); }, POVO[0]); conversa.fica = true; } });
const abertura = criarAbertura({ cena, j, LARC, noChao, VOVO, vo: gente.vo, dica: escreve, oleira: { p: POVO[3].p, lado: POVO[3].p.lado }, empresta, luzinha, luz: luzFolha, acabou: () => tardinha(), guarda: { k: cacs[0], x: curva(-9), z: -9 }, VELHO });
// o fogo do terreiro entra maior do que é, por causa dos bancos em volta dele
// dois objetos com um vão menor que o corpo formam um bolso: quem entra reto fica preso ali, de tecla apertada, andando sem sair do lugar (o robô que só vê a tela
// encalhou assim, entre o forno e a pedra da forja, e o mapa tinha 36 pares desses). Cada par vira um obstáculo só, liso: uma fila de círculos de um raio ao outro.
// Quem encosta escorrega pro lado. O quarto número marca o círculo que é só enchimento. O carrinho entra na conta porque nesta noite ele não roda:
// se um dia voltar a rodar, o sólido dele tem que ficar de fora daqui
{ const S = mundo.solidos, n = S.length; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const A = S[a], B = S[b], dx = B[0] - A[0], dz = B[1] - A[1]; if (Math.abs(dx) > 4 || Math.abs(dz) > 4) continue; const d = Math.hypot(dx, dz); if (d - A[2] - B[2] >= N.vao || d < Math.abs(A[2] - B[2]) + .05) continue; const k = Math.ceil(d / (Math.min(A[2], B[2]) * .6 + .06)); for (let i = 1; i < k; i++) { const t = i / k; S.push([A[0] + dx * t, A[1] + dz * t, A[2] + (B[2] - A[2]) * t, 1]); } } }
const trilho = criarTrilho({ x0: -48, z0: -62, lado: 90, solidos: () => [...mundo.solidos, [ALDEIA.x, ALDEIA.z, 3]], perto: mundo.casas.map((c) => [c.x, c.z, 7]), dentro: (x, z) => mundo.casas.some((c) => Math.hypot(...naCasa(x, z, c)) < 5.8), trilha: CAMINHO });
const rumo = criarRumo({ cena, j, P, curva, chao: (x, z) => pisoEm(x, z), livre: trilho.livre, lembrancas, lugar: { trilha: CAMINHO.slice(-7), pouso: luta.POUSO, velho: VELHO, moitas: MOITAS, casas: mundo.casas, minha: 4, matas: mundo.trechos, folha: FOLHA, gente: () => ['casa', 'vila'].includes(j.fase) ? POVO : [] } });
// ---------- pra onde ir: o objetivo, a marca na tela e o caminho por onde passa a linha da vó ----------
const VAO = noChao(LARC, 0, 3.9), VIZINHOS = [3, 0, 1].map((i) => POVO[i]), faltam = () => VIZINHOS.filter((q) => !j.sei[q.id]);
const vaiFerver = () => j.fase === 'volta' && !j.so && !luta.L.ferveu && !chefe.K.apagado && P.z < TERREIRO.z; // antes do terreiro velho, o caminho passa no pouso
const passouDele = () => j.fase === 'volta' && !chefe.K.apagado && dist(P, ALDEIA) < 23; // deu a volta pela mata e chegou na vila com o Acendedor ainda aceso
function chaveRumo() { const f = j.fase; if (f === 'noite' && j.cena >= 9) return 'ida'; // na porta, a decisão já tá tomada
  if (f === 'vila') return j.treino === 1 ? treino.rumo()[0] : j.pecas === 1 ? faltaPeca().length ? 'pecas' : 'montar' : !j.soube ? 'vila' : j.men < 7 ? 'menina' : 'conta'; if (f === 'volta' || f === 'pego') return chefe.fechada() ? 'chefe' : chefe.K.apagado ? 'entra' : passouDele() ? 'chefeAtras' : vaiFerver() ? 'ferver' : 'volta'; return f === 'conta' ? 'contaVo' : f; }
function alvoDe(longe) {
  const f = j.fase; if (f === 'vila') return j.treino === 1 ? treino.o.position : j.pecas === 1 ? pecaPerto()?.p || POVO[0].p : !j.soube ? faltam()[0]?.p : j.men < 7 ? MENINA.p : gente.vo.o.position;
  if (f === 'ida' || f === 'folha') return longe ? FOLHA : f === 'ida' ? CAMINHO[j.passoC] : null; if (f === 'volta') return chefe.fechada() || passouDele() ? chefe.K.o.position : vaiFerver() ? luta.POUSO : CASA; return DEPOIS.includes(f) ? depois.marca() : null;
}
function caminhoDe() {
  const f = j.fase, eu = { x: P.x, z: P.z }, alvo = alvoDe(true); if (!alvo || f === 'folha') return null; const dentro = naToca(P), entra = naToca(alvo), porta = alvo === CASA;
  if (dentro && entra || f === 'volta' && chefe.fechada() || porta && dist(P, CASA) < 1.5) return [eu, alvo]; // no mesmo cômodo, na luta e já na porta: reto
  const de = dentro ? SAIDA : eu, ate = entra || porta ? SAIDA : alvo; return [...(dentro ? [eu, VAO] : []), ...(trilho.caminho(de, ate, f === 'ida' || f === 'volta') || [de, ate]), ...(entra ? [VAO, alvo] : porta ? [alvo] : [])];
}
function empurra(p, raio, casaR) {
  let bateu = 0; for (const [x, z, q] of mundo.solidos) { const dx = p.x - x, dz = p.z - z, R = q + raio; if (dx > R || dx < -R || dz > R || dz < -R) continue; const d2 = dx * dx + dz * dz; if (d2 < R * R) { const d = Math.sqrt(d2) || .01; p.x = x + dx / d * R; p.z = z + dz / d * R; bateu = (dx * Math.cos(p.ang || 0) - dz * Math.sin(p.ang || 0)) > 0 ? 1 : -1; } }
  for (const c of mundo.casas) { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz) || .01; if (d < casaR) { p.x = c.x + dx / d * casaR; p.z = c.z + dz / d * casaR; bateu ||= 1; } } return bateu;
}
// a parede da casa, dos dois lados: quem tá dentro fica dentro, quem tá fora fica fora, e o vão da porta passa.
// As contas são na medida da casa: parede em 4.8, vão de .87 pra cada lado.
const PAREDE = { dentro: 4.3, fora: 5.4, vao: .87, chama: 1.7, folga: .6 }; // chama: quem encosta do lado da porta escorrega pra ela
function paredes() {
  for (const c of mundo.casas) {
    const [a, b] = naCasa(P.x, P.z, c); let d = Math.hypot(a, b), A = a, B = b; if (d >= PAREDE.fora) continue;
    const minha = c === LARC, fechada = DEPOIS.includes(j.fase), porta = !fechada && (minha || VILA.includes(j.fase));
    const tira = (x, z, r) => { const q = Math.hypot(A - x, B - z); if (q < r && q > .001) { A = x + (A - x) / q * r; B = z + (B - z) / q * r; } };
    if (d > PAREDE.dentro) {
      if (porta && B > 0 && Math.abs(A) < PAREDE.vao) A = lim(A, -PAREDE.folga, PAREDE.folga);
      else { const r = d < 4.85 || fechada ? PAREDE.dentro : PAREDE.fora; A *= r / d; B *= r / d; if (porta && B > 0 && Math.abs(A) < PAREDE.chama) A -= .045 * Math.sign(A); }
    }
    if (Math.hypot(A, B) <= PAREDE.dentro + .001) for (let v = 0; v < 3; v++) {
      if (B < -3.1) B = -3.1;                                                                          // prateleira
      { const x = Math.abs(A) - 1.95, z = 1.5 - B; if (x > 0 && z > 0) { if (x < z) A = 1.95 * Math.sign(A); else B = 1.5; } } // redes, e o canto atrás delas
      tira(0, .1, .85); for (const x of [-2.1, 2.1]) for (const z of [-1.9, 1.7]) tira(x, z, .42);   // mesa e esteios
      if (minha && !VOVO.deitada) tira(-1.07, -1.25, .6);                                             // a vó no banco
      if (minha && depois.fogo.visible && j.fase !== 'remedio') tira(-1.05, 1.5, .55);                  // o fogareiro, depois de servido o remédio
    }
    if (A !== a || B !== b) { const p = noChao(c, A, B); P.x = p.x; P.z = p.z; }
  }
}

function tapado(o) { const x = P.x - o.x, z = P.z - o.z, l = x * x + z * z; for (const [a, b, q] of mundo.solidos) { const t = ((a - o.x) * x + (b - o.z) * z) / l; if (t > .06 && t < .94 && Math.hypot(o.x + x * t - a, o.z + z * t - b) < q * .75) return true; } return false; }
// o que ele enxerga (a visão acompanha a cabeça) e o que ele ouve
function enxerga(k, d) { const o = k.o.position; if (P.esc || P.graca > 0 || luta.paz()) return 0; if (d < 1.1) return 3; if (d > N.visao) return 0; return Math.abs(giro(k.ang + (k.cabeca || 0), Math.atan2(P.x - o.x, P.z - o.z))) < N.angulo && !tapado(o) ? (d < 5 ? 3 : 1.6 - d / N.visao) : 0; }
const ouve = (d) => !P.esc && !(P.graca > 0) && !luta.paz() && (P.corre || P.alto > 0 || P.ruido > 0) && d < N.ouvir * lembrancas.S.barulho();
function vai(k, a, vel, dt) {
  const o = k.o.position, x = a.x - o.x, z = a.z - o.z, d = Math.hypot(x, z); let al = Math.atan2(x, z); if (k.desvia > 0) { k.desvia -= dt; al += k.ladoD * 1.15; }
  k.ang += giro(k.ang, al) * Math.min(1, dt * (vel > 2 ? 8 : 3.2)); const v = Math.min(d / dt, vel * Math.max(.15, Math.cos(giro(k.ang, al)))), q = { x: o.x + Math.sin(k.ang) * v * dt, z: o.z + Math.cos(k.ang) * v * dt, ang: k.ang };
  const b = empurra(q, .34, 7.4); if (b && !(k.desvia > 0)) { k.desvia = .35; k.ladoD = b; } o.x = q.x; o.z = q.z; k.vel = v; return d;
}
const atras = (k) => Math.atan2(P.x - k.o.position.x, P.z - k.o.position.z);
// ---------- a parada ----------
// ele ainda espera até .9 s pro pé cair na posição certa: por isso o sorteio acaba um pouco antes
const sorteio = () => TRAVA.de + Math.random() * Math.max(0, TRAVA.ate - TRAVA.de - .9);
function comecaTrava(k, lado, vel) { Object.assign(k, { est: 'trava', tt: 0, lado, v0: vel, livre: j.t + TRAVA.dura + TRAVA.espera, sorte: sorteio() }); }
function trava(k, dt) {
  const o = k.o.position, t = k.tt += dt, C = TRAVA;
  k.vel = t < C.freia ? k.v0 * (1 - t / C.freia) : t > C.anda ? N.ronda * Math.min(1, (t - C.anda) / (C.dura - C.anda)) : 0;
  if (k.vel) { const q = { x: o.x + Math.sin(k.ang) * k.vel * dt, z: o.z + Math.cos(k.ang) * k.vel * dt, ang: k.ang }; empurra(q, .34, 7.4); o.x = q.x; o.z = q.z; }
  const u = lim((t - C.vira) / (C.virou - C.vira), 0, 1); k.cabeca = k.lado * C.angulo * (t < C.desvira ? 1 - (1 - u) * (1 - u) : 1 - suave(lim((t - C.desvira) / (C.voltou - C.desvira), 0, 1)));
  if (t >= C.dura) { k.est = 'ronda'; k.fimTrava = 1; }
}
function fareja(k, d) { som.fareja(d, lim(Math.sin(rumoDe(k.o.position)), -.95, .95)); }
// (ideia da IA, sem o sim do Juan) na ida ninguém te ataca, mas quem te farejou vem atrás. Só anda quando você não tá olhando: você ouve o passo, vira, e ele tá parado, mais perto
const VIGIA = { perto: 4.2, vel: 2.5, corda: 26, demora: .35, pescoco: 1.15, vira: 2.6 }; // até onde chega (m), com que pressa (m/s), quão longe do posto vai (m), quanto espera depois que você vira as costas (s), quanto a cabeça gira (rad) e a pressa dela
function vigia(k, dt, i, d) {
  const o = k.o.position, vendo = Math.abs(rumoDe(o)) < Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + .06 && d < 45; k.costas = vendo ? 0 : (k.costas || 0) + dt;
  if (k.costas > VIGIA.demora) { if (k.cheirou && j.fase === 'ida' && d > VIGIA.perto && Math.hypot(P.x - POSTO[i].x, P.z - POSTO[i].z) < VIGIA.corda) vai(k, P, VIGIA.vel, dt); else k.ang += giro(k.ang, atras(k)) * Math.min(1, dt * 3); } // sem ninguém vendo, o corpo vira
  k.vigia = mix(k.vigia || 0, lim(giro(k.ang, atras(k)), -VIGIA.pescoco, VIGIA.pescoco), Math.min(1, dt * VIGIA.vira)); // com você vendo, só a cabeça te segue
}
// um te viu e bateu no lampião: os outros respondem de onde estão, um de cada vez. Dá pra ouvir quantos são e de que lado
function chamaOutros(k) { let n = 0; for (const q of cacs) if (q !== k && !q.apagado && q.est !== 'corre' && dist(q.o.position, P) < 60) q.responde = .7 + n++ * .55 + Math.random() * .3; }
function pensa(k, dt, i) {
  const o = k.o.position, d = dist(o, P), antes = k.vel; k.vel = 0; k.abaixa = 0; if (k.est !== 'trava') k.cabeca = (k.cabeca || 0) * Math.exp(-14 * dt);
  if (k.est === 'preso') { k.preso -= dt; if (k.preso <= 0) { k.est = 'ouve'; k.visto = o.clone(); k.e = 0; } }
  else if (j.fase !== 'volta') {
    if (k.est === 'olha' && j.fase !== 'vira') vigia(k, dt, i, d); else { k.vigia = mix(k.vigia || 0, 0, Math.min(1, dt * 6)); k.ang += giro(k.ang, atras(k)) * Math.min(1, dt * (j.fase === 'vira' ? (j.vira === 3 ? 6 : 0) : 5)); }
    if (k.est === 'olha' && !k.cheirou && d < 7 && !P.esc && j.fase === 'ida') { k.est = 'cheira'; k.e = 0; k.f = 0; k.cheirou = 1; som.alarme(); if (!j.regra) dica(av('cheira'), 3); }
    if (k.est === 'cheira') { k.e += dt; k.abaixa = k.e > .7 && k.e < 2.6 ? 1 : 0; if (d > 2 && k.e < 2) vai(k, P, 1.3, dt); if (!k.f && k.e > .8) { k.f = 1; fareja(k, d); } if (k.e > 3) { k.est = 'olha'; if (!j.regra) { j.regra = 1; j.fila = j.fila.filter((q) => q[4] !== 'vigilia'); /* já se apresentou */ dica(av('cheirou'), 5); lembrar('facho', av('facho'), 5, 30); } } }
    if (d < .95 && d > .01) { P.x += (P.x - o.x) / d * (.95 - d); P.z += (P.z - o.z) / d * (.95 - d); }
  }
  else {
    k.vigia = (k.vigia || 0) * Math.exp(-6 * dt); if (k.responde > 0 && (k.responde -= dt) <= 0) { k.sinal = 1; som.responde(d, lim(Math.sin(rumoDe(o)), -.95, .95)); }
    if (luta.pensa(k, dt, d)) return d;
    const v = enxerga(k, d), q = v || (ouve(d) ? .7 : 0); if (k.est === 'trava' && v) k.sus = 1; if (k.est === 'ronda' || k.est === 'fareja') k.sorte -= dt;
    if (k.est !== 'corre') { if (q && k.sus > .3 && !j.avisoLuz) { j.avisoLuz = 1; dica(av('percebeu'), 3); } k.sus = lim(k.sus + (q ? q * dt / ((N.perceber + j.pegos * .25) * lembrancas.S.perceber()) : -dt * .6), 0, 1); if (k.sus >= 1) { k.est = 'corre'; k.e = 0; som.viu(); chamaOutros(k); j.viram = (j.viram || 0) + 1; if (j.viram < 2) j.viuDe = j.t; const q1 = 'quem' + k.tipo?.nome, lendo = j.viram > 1 && $('dica').textContent && j.t - (j.dicaDe ?? -9) < 2.4; /* tem aviso novo na tela: deixa ler */ if (lendo) { /* o olho e o som já dizem que ele viu */ } else if (j.viram > 1 && k.tipo?.quem && !j.avisou[q1]) { j.avisou[q1] = 1; dica(k.tipo.quem, 4); } else dica(av(j.viram < 2 ? 'viu' : 'viu2'), j.viram < 2 ? 4.5 : 1.6); /* na primeira vez, o que fazer; depois, quem é cada um */ } }
    if (k.est === 'corre') { if (q) { k.visto = V(P.x, 0, P.z); k.e = 0; } else k.e += dt; const f = luta.persegue(k, dt, d, q) ?? vai(k, k.visto, N.corre * (k.tipo?.vel || 1), dt); if (k.est === 'corre' && !q && (f < .6 || k.e > 3.2)) { k.est = 'procura'; k.e = 0; k.f = 0; k.sus = .3; } }
    else if (k.est === 'trava') trava(k, dt);
    else if (k.est === 'ouve') { k.e += dt; if (vai(k, k.visto, 3, dt) < 1 || k.e > 9) { k.est = 'procura'; k.e = 0; k.f = 0; } }
    else if (k.est === 'procura') { k.e += dt; k.ang += Math.sin(k.e * 2.1) * dt * 1.7; k.abaixa = k.e < 1.7 ? 1 : 0; if (!k.f && k.e > .2) { k.f = 1; fareja(k, d); } if (k.e > 3.6) { k.est = 'ronda'; k.e = 0; } }
    // passou perto de você na moita: chega, para na frente do vão e fareja
    else if (k.est === 'fareja') { k.e += dt; if (!P.esc) k.est = 'ronda'; else if (d > 1.9 && k.e < 2.4) vai(k, P, 1.1, dt); else { if (!k.f) { k.f = 1; k.e = 2.4; fareja(k, d); dica(av('fareja'), 2.4); } k.abaixa = 1; k.ang += giro(k.ang, atras(k)) * Math.min(1, dt * 3); if (k.e > 5) { k.est = 'ronda'; k.calma = 11; k.e = 0; k.i++; if (!j.casco) { j.casco = 1; dica(av('casco'), 4); } } } }
    else { k.calma = (k.calma || 0) - dt; const l = RONDA[i]; k.e += dt; if (vai(k, l[k.i % l.length], N.ronda, dt) < .8 || k.e > 16) { k.i++; k.e = 0; } if (P.esc && d < 5 && k.calma <= 0) { k.est = 'fareja'; k.e = 0; k.f = 0; }
      // barulho: trava na hora, pro teu lado. Sorteada: lado no dado, sem consultar onde você tá. Se já tá te vendo, não trava
      if (k.est === 'ronda' && !v && j.t > k.livre) { if (ouve(d)) comecaTrava(k, giro(k.ang, atras(k)) > 0 ? 1 : -1, antes); else if (k.sorte <= 0 && k.naPassada()) comecaTrava(k, Math.random() < .5 ? 1 : -1, antes); } }
  }
  return d;
}
function corpo(k, dt, d, i) {
  const o = k.o.position, solto = k.est !== 'preso'; o.y = pisoEm(o.x, o.z); k.mexe(dt, j.t, i); k.vin.visible = !solto; if (!solto) { k.nasce = Math.min(1, (k.nasce || 0) + dt * 2.6); const q = suave(lim((k.nasce - .3) / .7, 0, 1)), s = k.preso < .5 ? k.preso * 2 : 1; k.vin.scale.set(1.5 - .5 * q, Math.max(.02, q * s), 1.5 - .5 * q); k.b.rotation.z = Math.sin(j.t * 19) * .05 * q; } else k.b.rotation.z *= .8;
  // na ida o lampião fica baixo; depois do branco, acende
  k.forca = mix(k.forca || 0, k.apagado ? 0 : !solto ? .2 : ['volta', 'vira', 'pego', 'manha'].includes(j.fase) || k.est === 'cheira' ? 1 : .22, Math.min(1, dt * 3)); const cor = k.est === 'corre' || j.alarme ? 0xff5a34 : k.sus > .15 || k.est === 'ouve' ? 0xff9a3c : 0xffc873; k.facho.material.color.set(cor); k.facho.material.opacity = .13 * k.forca * lim((d - 3.5) / 6, 0, 1); k.facho.visible = k.forca > .3; k.halo.material.color.set(cor); k.halo.material.opacity = .2 + .4 * k.forca; k.halo.scale.setScalar((.5 + .9 * k.forca) * (.4 + Math.min(2, d * .085)) * (1 + 1.3 * (k.sinal || 0))); k.sinal = Math.max(0, (k.sinal || 0) - dt * 1.6); k.cor = cor;
  if (k.vel > .2) { k.ps = (k.ps ?? 0) - dt * k.vel; if (k.ps < 0) { k.ps = k.vel > 2.6 ? 1.35 : .85; passoDele(k, d, i); } }
}
function acende() { const l = [...cacs, ...(chefe.K.o.visible ? [chefe.K] : [])].sort((a, b) => dist(a.o.position, P) - dist(b.o.position, P)); luzes.forEach((s, i) => { const k = l[i], a = k.ang, h = a + (k.cabeca || 0), o = k.o.position, x = o.x + Math.cos(a) * k.luz.x + Math.sin(a) * k.luz.z, z = o.z - Math.sin(a) * k.luz.x + Math.cos(a) * k.luz.z; s.position.set(x + Math.sin(h) * .5, o.y + 1.1, z + Math.cos(h) * .5); s.target.position.set(o.x + Math.sin(h) * 8, o.y + .1, o.z + Math.cos(h) * 8); s.color.set(k.cor || 0xffb45e); s.intensity = k.forca > .3 ? 55 * k.forca * (.94 + .06 * Math.sin(j.t * 13 + i)) : 0; }); }

// a palma, a poeira que sobe do chão e o chão que perde a cor na hora: sopro.js
const sopro = criarSopro({ cena, cam, mats, tx, poeiraT: nevoaT, j, P, arma: luta.lamina, pe: () => j.fase === 'folha' ? FOLHA : P, empresta });
// a raiz cresce de você pra ele: guarda o índice inteiro e mostra só o começo de cada fio
function crescer(m, u) { if (m.u === u && m.g === m.geometry) return; m.u = u; const ix = m.geometry.index; if (m.g !== m.geometry) { m.g = m.geometry; m.cheio = ix.array.slice(); } const t = m.tudo, n = Math.floor(t * u / 30) * 30; for (let f = 0; f < 3; f++) for (let i = 0; i < t; i++) ix.array[f * t + i] = i < n ? m.cheio[f * t + i] : 0; ix.needsUpdate = true; }

// ---------- partida ----------
function poePosto() { cacs.forEach((k, i) => { k.o.position.set(POSTO[i].x, 0, POSTO[i].z); Object.assign(k, { est: 'olha', cheirou: 0, e: 0, sus: 0, preso: 0, i: 0, visto: null, calma: 0, f: 0, cabeca: 0, vigia: 0, costas: 0, responde: 0, sinal: 0, ang: atras(k) }); }); }
function zera() {
  for (const q of PECAS) { q.tem = 0; q.o.visible = false; }
  mundo.escurece(0); manchas = QUANTAS.value = 0; for (const m of CINZA.value) m.w = 0; cinza(VELHO.x, VELHO.z, VELHO.r); CINZA.value[0].z = VELHO.r; Object.assign(j, { fase: 'ida', t: 0, tf: 0, emp: 0, tenta: 0, vilaE: 0, brancos: 0, pegos: 0, escondeu: 0, rec: 0, fuga: 0, abriu: 0, viu: 0, ultima: null, susto: 0, passoC: 0, puxa: 0, regra: 0, avisoLuz: 0, viu2: 0, alarme: 0, sopro: 0, avisou: {}, fila: [], casco: 0, so: 0, escolhe: null, sei: {}, disse: {}, esperou: 0, falou: 0, quedas: 0, viram: 0, vazio: 0, baixa: 0, podeCatar: false }); escreve(''); lembrancas.zera(); impacto.zera(); rumo.zera(); visao.acaba(); sopro.zera(); semente.zera(); document.body.classList.remove('filme', 'caiu'); depois.zera(); luta.zera(); chefe.zera(); treino.zera(); j.chefeCaiu = j.apagou = 0; $('escolha').hidden = true; document.body.classList.remove('escolhe'); luzFolha.color.set(0xb6da74);
  Object.assign(P, { esc: false, parado: 0, trava: 0, vel: 0, vx: 0, vz: 0, pede: 0, pitch: -.02, baixo: 0, alto: 0, corre: 0, sentado: 0 }); planta.colhe(false); plHalo.visible = true; mao.visible = false; for (const s of nevoa) { s.k = 0; s.visible = false; }
  Object.assign(j, { soube: 0, canto: 0, perto: null, cena: 0, h: 1.18, rot: '', men: 0, mt: 0, arT: 0, luzM: 0, vira: 0, costura: 0, pecas: 0, monta: 0, aula: 0, chamou: 0, gritou: 0, pega: 0, olhoA: -1 }); document.body.classList.remove('amanhece'); VOVO.tosse = 0; VOVO.falha = 0; luzinha.visible = false; MENINA.p.copy(M_MOITA); MENINA.g.o.position.copy(M_MOITA); MENINA.ang = virado(M_MOITA, CARRO); voltaJa(); for (const q of POVO) Object.assign(q, { n: 0, fala: 0, papo: 0, olha: 0, sobe: 0 }); poePosto(); jogadas++; $('inicio').hidden = $('fim').hidden = true; $('hud').hidden = $('mov').hidden = false; $('preto').classList.remove('on'); botao(false); dica(''); liga(); travar(); $('c').focus();
}
// a noite inteira: a abertura (só na primeira partida) e a casa, de tarde. direto: pula a abertura
function comecar(direto) {
  const abre = !direto && !jogadas; zera(); j.fase = abre ? 'abre' : 'casa'; j.h = .84; poeVo(false); const p = noChao(LARC, .35, 2.05), v = noChao(LARC, -1, -1.15); P.x = p.x; P.z = p.z; P.y = p.y; P.yaw = Math.atan2(-(v.x - p.x), -(v.z - p.z)); P.pitch = -.12;
  if (!abre) return tardinha(); document.body.classList.add('filme'); abertura.comecar();
}
function tardinha() { document.body.classList.remove('filme'); luzinha.visible = false; j.fase = 'casa'; conversar(FALAS.casa, () => { j.fase = 'vila'; j.costura = 0; P.sentado = 0; dica(av('anda'), 6); lembrar('mapa', av('mapa'), 6, 40); }); }
// só a fuga: começa na porta, já de noite. direto: sem a escolha da primeira lembrança
function nova(direto) { zera(); j.so = 1; j.pecas = 2; Object.assign(j.sei, { oleira: 1, ferreiro: 1, acaua: 1, menina: 1, noite: 1 }); poeVo(true); const ux = (ALDEIA.x - LAR.x) / 16.5, uz = (ALDEIA.z - LAR.z) / 16.5; P.x = CASA.x + ux * 4.6; P.z = CASA.z + uz * 4.6; P.y = pisoEm(P.x, P.z); P.yaw = Math.atan2(-(CAMINHO[2].x - P.x), -(CAMINHO[2].z + 2 - P.z)); j.passoC = 1; saiDeCasa(); if (!direto) primeira(() => dica(av('sai'), 6)); }
// só o fim: já de volta em casa, com a folha
function soFim() { zera(); poeVo(true); Object.assign(j.sei, { noite: 1, branco: 1 }); j.brancos = location.hash === '#remedio-cinza' ? 2 : 1; cinza(FOLHA.x, FOLHA.z, 6); planta.colhe(true); plHalo.visible = false; const p = noChao(LARC, 0, 3); P.x = p.x; P.z = p.z; P.y = p.y; depois.chegar(); }
function saiDeCasa() { j.fase = 'ida'; j.sei.noite = 1; botao(false); poePosto(); dica(av('sai'), 6); rumo.acende(22); lembrar('vigilia', av('vigilia'), 6, 40); }
function botao(v) { j.botao = v; j.rot = ''; $('sopra').hidden = $('carga').hidden = !v; }
// pular pro lado ou pra trás, na volta, é desviar. Parado ou pra frente, é o pulo de sempre
function pular() { if (j.fase === 'abre' && !pausado) return abertura.passa(); if (pausado || j.escolhe || P.trava > 0 || !SOLTO.includes(j.fase)) return; if (P.alto > 0) { P.pede = N.guarda; return; } { const mx = (tecla.KeyD || 0) - (tecla.KeyA || 0) + dedo.x, mz = (tecla.KeyS || tecla.ArrowDown || 0) - (tecla.KeyW || tecla.ArrowUp || 0) + dedo.y; if ((j.fase === 'volta' || j.treino === 1) && (Math.abs(mx) > .3 || mz > .3) && luta.desviar(mx, mz)) return; } P.sobe = N.pulo; P.alto = .001; if (P.esc) som.folhagem(); P.esc = false; P.parado = 0; som.pulo(); }
// raiz branca que corre pelo chão, de você até o pé dele: é ela que prende
const raizes = Array.from({ length: 3 }, () => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ color: 0xdfe9ee, emissive: 0x9fb4c4, emissiveIntensity: .9, roughness: 1 })); m.visible = false; m.k = 0; cena.add(m); return m; });
function corre(m, k, x, z) { const o = k.o.position, d = Math.hypot(o.x - x, o.z - z) || 1, nx = (o.z - z) / d, nz = -(o.x - x) / d, gs = []; for (let f = 0; f < 3; f++) { const p = []; for (let i = 0; i <= 12; i++) { const u = i / 12, q = Math.sin(u * Math.PI) * Math.sin(u * 9 + f * 2.1) * .45 + (f - 1) * .22 * (1 - u * .5), a = x + (o.x - x) * u + nx * q, b = z + (o.z - z) * u + nz * q; p.push(V(a, altura(a, b) + .02 + Math.abs(Math.sin(i * 1.7 + f)) * .05, b)); } gs.push(new T.TubeGeometry(new T.CatmullRomCurve3(p), 40, .035 - f * .006, 5)); } m.geometry.dispose(); m.geometry = gs.length > 1 ? T.mergeGeometries(gs) : gs[0]; m.partes = 3; m.tudo = m.geometry.index.count / 3; m.k = 0; m.dura = N.prende; m.visible = true; }
// um clique: ele puxa o ar (a tela fecha, treme e a luz do chão corre pra você) e solta sozinho
// na folha ele nunca soprou na vida: duas vezes sai só ar. Na terceira ele puxa com tudo, e é por isso que sai branca
function soprar() { if (!j.botao || j.rec > 0 || j.puxa > 0 || P.trava > 0 || pausado || !['folha', 'volta'].includes(j.fase)) return;
  if (j.fase === 'folha' && !j.so) { if (j.tenta < N.tenta) { j.tenta++; j.vazio = .7; P.trava = .9; P.parado = -.6; som.assopra(); dica(av(j.tenta < N.tenta ? 'soAr1' : 'soAr2'), 4); return; } dica(av('puxa')); }
  j.puxaT = j.puxa = j.fase === 'folha' ? N.puxaFolha : N.puxa; if (P.esc) som.folhagem(); P.esc = false; P.parado = -.6; som.puxa(j.puxaT); }
function soltarAr() {
  if (!j.botao || j.rec > 0 || P.trava > 0 || pausado || !['folha', 'volta'].includes(j.fase)) return; P.trava = .6; j.rec = N.recarga; j.brancos++; P.esc = false; P.parado = -.4; j.sopro = 1; som.solta(); try { navigator.vibrate?.([30, 20, 70]); } catch {}
  const prim = j.fase === 'folha', cx = prim ? FOLHA.x : P.x, cz = prim ? FOLHA.z : P.z; cinza(cx, cz, prim ? 6 : 4.6, SOPRO.chao[prim ? 1 : 0]);
  nevoa.forEach((s, i) => { const a = i / nevoa.length * 6.283, v = 3 + Math.random() * 6; s.position.set(cx + Math.cos(a) * .5, altura(cx, cz) + .25 + Math.random() * .3, cz + Math.sin(a) * .5); s.v.set(Math.cos(a) * v, .1 + Math.random() * .3, Math.sin(a) * v); s.k = 1; s.visible = true; }); som.branco();
  if (prim) { j.fase = 'vira'; j.fila = []; /* o que ficou da ida não vale mais */ j.tf = 0; j.vira = 0; botao(false); conversar(FALAS.saiu, () => { j.vira = 1; j.tf = 0; }); return; }
  let n = 0; for (const k of cacs) if (k.apagado) continue; else if (dist(k.o.position, P) < N.alcance) { Object.assign(k, { est: 'preso', preso: N.prende, sus: 0, nasce: 0 }); corre(raizes[n], k, P.x, P.z); som.raiz(dist(k.o.position, P)); n++; } else Object.assign(k, { est: 'ouve', visto: longeDeTudo(P.x, P.z, .5), e: 0 });
  if (chefe.soprado()) { const m = raizes[Math.min(n, 2)]; corre(m, chefe.K, P.x, P.z); m.dura = chefe.K.preso; som.raiz(dist(chefe.K.o.position, P)); dica(av('prendeuChefe'), 3); return; }
  dica(n ? AVISO.prendeu[n > 1 ? 1 : 0] : av('naoPrendeu'), 3.2);
}
function pego(k) { if (j.fase !== 'volta') return; j.puxa = 0; j.fase = 'pego'; j.tf = 0; j.pegos++; if (k.chefe) j.quedas++; j.quem = k; j.susto = 1; P.esc = false; P.vx = P.vz = 0; som.pegou(); botao(false); escreve(''); try { navigator.vibrate?.([90, 40, 160]); } catch {} }
function comecaVolta(prim) {
  document.body.classList.remove('caiu'); j.fase = 'volta'; j.rec = prim ? 3 : 0; P.trava = 0; P.parado = -1; P.graca = prim ? 0 : 5; botao(true); planta.colhe(true); plHalo.visible = false; mao.visible = mao.lamina.visible = true;
  const noDuelo = !prim && !!j.quem?.chefe && !chefe.K.apagado; if (noDuelo) { P.x = chefe.BEIRA.x; P.z = chefe.BEIRA.z; P.y = pisoEm(P.x, P.z); P.pitch = 0; P.parado = 0; P.yaw = Math.atan2(-(chefe.POSTO.x - P.x), -(chefe.POSTO.z - P.z)); } else if (!prim) { const m = j.ultima || FOLHA, p = j.ultima ? m : V(FOLHA.x - 1.5, 0, FOLHA.z); P.x = p.x; P.z = p.z; P.y = pisoEm(P.x, P.z); P.pitch = 0; P.parado = 0; P.yaw = Math.atan2(-(CASA.x - P.x), -(CASA.z - P.z)); }
  espalha(prim); if (prim || !chefe.K.apagado) chefe.zera(noDuelo); const disse = luta.volta(prim); if (disse) return lembrar(...(noDuelo ? ['rodaAcesa', av('rodaAcesa')] : ['escapou', av('escapou')]), 5, 30);
  if (!prim) return dica(av(noDuelo ? 'rodaAcesa' : 'escapou'), 6);
  // o que mudou e o que fazer. O resto (facho, mica, luta) aparece na hora em que serve
  j.sei.branco = 1; dica(av('branco'), 6); lembrar('corre', av('corre'), 6, 70, 2);
}
// põe os mascarados na ronda, longe de você. so: só os que passam no filtro (quem tava de lampião apagado, depois do descanso)
function espalha(prim, so) {
  cacs.forEach((k, i) => { if (so && !so(k)) return; const l = RONDA[i]; let q = prim ? [Math.floor(Math.random() * 3), 0, 1 + Math.floor(Math.random() * 2)][i] : 0; if (!prim) { const bons = l.map((p, n) => n).filter((n) => dist(l[n], P) > 19); l.forEach((p, n) => { if (dist(p, P) > dist(l[q], P)) q = n; }); if (bons.length) q = bons[Math.floor(Math.random() * bons.length)]; } k.o.position.set(l[q].x, 0, l[q].z); Object.assign(k, { est: 'ronda', i: q + 1, sus: 0, preso: 0, visto: null, e: 0, calma: 4, cabeca: 0, livre: 0, sorte: sorteio() }); });
}
// os números da noite: só entra o que aconteceu
function contas(brancos) {
  const v = (n, um = 'vez', mais = 'vezes') => `${n} ${n === 1 ? um : mais}`, s = Math.round(j.fuga), min = Math.floor(s / 60), l = [];
  if (j.apagou) l.push(`apagou ${v(j.apagou, 'lampião', 'lampiões')}`); if (j.raspou) l.push(`desviou raspando ${v(j.raspou)}`); if (j.escondeu) l.push(`se escondeu ${v(j.escondeu)}`); if (brancos) l.push(`soltou branco mais ${v(brancos)}`); if (j.devolveu) l.push(`devolveu ${j.devolveu} de lume pra terra`);
  const junto = l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}` : l[0];
  return `A volta levou ${min ? v(min, 'minuto', 'minutos') + (s % 60 ? ' e ' : '') : ''}${s % 60 || !min ? v(s % 60, 'segundo', 'segundos') : ''}. ${junto ? `Você ${junto}. ` : ''}${j.pegos ? `Caiu ${v(j.pegos)}.` : 'Não caiu nenhuma vez.'}`;
}
function acabar() { j.fase = 'fim'; botao(false); escreve(''); som.chegou(); $('preto').classList.add('on'); setTimeout(() => { if (document.pointerLockElement) document.exitPointerLock(); $('hud').hidden = $('mov').hidden = true; const b = j.brancos - 1; $('ft').textContent = j.so ? FIM.soFuga : FIM.titulo; $('fp').textContent = !j.so ? depois.resumo() : b ? FIM.soCinza : FIM.soLimpo; $('fn').textContent = j.fuga ? contas(b) : ''; $('fim').hidden = false; $('preto').classList.remove('on'); }, teste ? 0 : 1100); }

// ---------- você ----------
let soltoAnt = true, naFolha = false;
function andar(dt) {
  P.trava = Math.max(0, P.trava - dt); P.pede = Math.max(0, (P.pede || 0) - dt); const pode = SOLTO.includes(j.fase) && P.trava <= 0 && !luta.preso() && !j.escolhe;
  P.yaw += ((tecla.ArrowLeft || 0) - (tecla.ArrowRight || 0)) * 1.9 * dt;
  let mx = (tecla.KeyD || 0) - (tecla.KeyA || 0) + dedo.x, mz = (tecla.KeyS || tecla.ArrowDown || 0) - (tecla.KeyW || tecla.ArrowUp || 0) + dedo.y; const m = Math.hypot(mx, mz);
  if (P.alto > 0) { P.sobe -= N.peso * dt; P.alto += P.sobe * dt; if (P.alto <= 0) { P.alto = 0; P.baque = .06 + .05 * lim(-P.sobe / 5, 0, 1); som.passo(true); som.passo(false); if (P.pede > 0) { P.pede = 0; pular(); } } } P.baque = (P.baque || 0) * Math.exp(-11 * dt);
  // o corpo segue a velocidade, não a tecla: arranca, freia e carrega o embalo no pulo
  const leva = (v) => { P.x += P.vx * dt; P.z += P.vz * dt; empurra(P, .32, 0); paredes(); }, para = () => { const k = Math.exp(-(P.alto > 0 ? 1.2 : N.freia) * dt); P.vx *= k; P.vz *= k; if (Math.hypot(P.vx, P.vz) > .06) leva(); else P.vx = P.vz = 0; P.vel = Math.hypot(P.vx, P.vz); };
  { const na = j.fase === 'folha' || j.fase === 'vira'; if (na !== naFolha) { naFolha = na; document.body.classList.toggle('naFolha', na); } } // a legenda sobe pra não tapar a planta
  if (soltoAnt !== SOLTO.includes(j.fase)) { soltoAnt = !soltoAnt; document.body.classList.toggle('parado', !soltoAnt); } // sem andar, os botões de andar somem
  if (!pode || m < .18) { P.anda = P.corre = 0; P.canto = P.cantoG = P.cantoV = 0; if (!pode) { if (luta.preso() || P.sentado) P.vx = P.vz = P.vel = 0; else para(); return; } para(); P.parado += dt; const q = MOITAS.find((o) => dist(o, P) < N.moita && !(j.fase === 'vila' && o === MOITA_M));
    if (q && P.parado > N.fecha && !P.alto) { if (!P.esc) { P.esc = true; j.ultima = q; if (j.fase === 'volta') j.escondeu++; som.folhagem(); if (!luta.lendo()) dica(''); if (['vila', 'ida'].includes(j.fase) && !j.viu2 && !conversa) { j.viu2 = 1; dica(av('moita'), 3); } } const k = Math.min(1, dt * 6); P.x = mix(P.x, q.x, k); P.z = mix(P.z, q.z, k); } }
  else { if (P.esc) som.folhagem(); P.esc = false; P.parado = 0; P.anda = 1; if (m > 1) { mx /= m; mz /= m; } P.corre = tecla.ShiftLeft || tecla.ShiftRight || tecla.corre ? 1 : 0; const quer = (P.corre ? N.foge * lembrancas.S.corrida() : N.anda) * (j.puxa > 0 ? .45 : 1) * luta.freio() * (mz > .5 ? .7 : 1), s = Math.sin(P.yaw), c = Math.cos(P.yaw), k = 1 - Math.exp(-(P.alto > 0 ? N.noAr : N.arranca) * dt);
    // a tecla manda pra (wx, wz). Se um objeto barra esse rumo por mais de um instante, o corpo contorna pelo lado, em vez de ficar empurrando parado (N.canto).
    // Começa pelo lado pra onde já ia escorregando e segue nele até o rumo da tecla ficar livre. Sem saída desse lado, tenta o outro uma vez; sem saída nos dois, para: é beco.
    // Parede de casa sozinha não conta: de frente pra ela o corpo para, como sempre parou
    let wx = mx * c + mz * s, wz = -mx * s + mz * c; const wl = Math.hypot(wx, wz) || 1, pas = Math.max(quer * dt, .04), C = N.canto;
    const sonda = (g, f) => { const ax = P.x, az = P.z, cg = Math.cos(g) * f, sg = Math.sin(g) * f; P.x += (wx * cg - wz * sg) / wl * pas; P.z += (wx * sg + wz * cg) / wl * pas; const bx = P.x, bz = P.z; empurra(P, .32, 0); const tocou = P.x !== bx || P.z !== bz; paredes(); const r = [P.x - ax, P.z - az, tocou]; P.x = ax; P.z = az; return r; };
    if (!P.alto) { const [fx, fz, tocou] = sonda(0, 1), lado = (wx * fz - wz * fx) / wl, boa = (g) => { const [x, z] = sonda(g, C[1]); return Math.hypot(x, z) > pas * C[1] * .6; }, rumoW = Math.atan2(wx, wz);
      if (P.cantoV && Math.abs(Math.atan2(Math.sin(rumoW - P.cantoW), Math.cos(rumoW - P.cantoW))) > .45) P.canto = P.cantoG = P.cantoV = 0; // virou o rosto: conta de novo
      // barrado: o passo da tecla rende menos que C[2] do que devia, ou escorrega de volta pro lado de onde o contorno vem tirando o corpo
      const barra = tocou && (Math.hypot(fx, fz) < pas * C[2] || P.cantoG && lado * P.cantoG < -pas * .02);
      P.canto = barra ? Math.min(C[0] + .12, (P.canto || 0) + dt) : Math.max(0, (P.canto || 0) - dt * 3); if (!P.canto) P.cantoV = 0;
      if (P.canto <= C[0] || P.cantoV >= 2) P.cantoG = 0;
      else if (!P.cantoG || !boa(P.cantoG)) { if (!P.cantoG) P.cantoF = (P.vel || 0) / (quer || 1) / C[1] + .05; /* entra no contorno com a velocidade que o corpo já tinha escorregando */ const l = P.cantoG ? Math.sign(P.cantoG) : Math.abs(lado) > pas * .02 ? Math.sign(lado) : P.cantoL || 1; let g = C[3].map((q) => q * l).find(boa) || 0;
        if (!g && !P.cantoV) { g = C[3].map((q) => -q * l).find(boa) || 0; P.cantoV = 1; } if (!g) P.cantoV = 2; P.cantoG = g; P.cantoW = rumoW; if (g) P.cantoL = Math.sign(g); }
      if (P.cantoG) { P.cantoF = Math.min(1, P.cantoF + dt / .12); const f = C[1] * P.cantoF, cg = Math.cos(P.cantoG) * f, sg = Math.sin(P.cantoG) * f; [wx, wz] = [wx * cg - wz * sg, wx * sg + wz * cg]; } }
    // contornando, a velocidade é a do contorno e pronto: se fosse crescendo aos poucos, o passo miúdo morria na dobra entre dois objetos e o corpo não saía
    if (P.cantoG && !P.alto) { P.vx = wx * quer; P.vz = wz * quer; } else { P.vx += (wx * quer - P.vx) * k; P.vz += (wz * quer - P.vz) * k; } const x0 = P.x, z0 = P.z, quis = Math.hypot(P.vx, P.vz) * dt; leva(); const v = Math.hypot(P.x - x0, P.z - z0);
    /* bateu: fica com a velocidade que sobrou, e o passo e o balanço param junto */ if (dt > 0 && v < quis * .97) { P.vx = (P.x - x0) / dt; P.vz = (P.z - z0) / dt; } P.vel = Math.hypot(P.vx, P.vz);
    { const x = lim(P.x, -50, 46), z = lim(P.z, -70, 30); if (x !== P.x || z !== P.z) { P.x = x; P.z = z; if (!$('dica').textContent) dica(av('fim'), 2.5); } } const a = P.passo; P.passo += v; if (!P.alto && Math.floor(a / 1.9) !== Math.floor(P.passo / 1.9)) som.passo(Math.abs(P.x - curva(P.z)) < 4.8); }
}
let bat = 0, tq = 0;
// meio: conta do meio de um quadro lento. Anda e pensa, mas não gasta sombra
function atualizar(dt, meio = false) {
  j.t += dt; const f = j.fase, vivo = f !== 'inicio' && f !== 'fim', emCasa = DEPOIS.includes(f); voz.acompanha(); if (dicaAte && j.t > dicaAte) dica(''); let min = 99;
  if (vivo) {
    j.rec = Math.max(0, j.rec - dt); if (j.puxa > 0) { j.puxa -= dt; if (j.puxa <= 0) { j.puxa = 0; soltarAr(); } } P.graca = Math.max(0, (P.graca || 0) - dt); if (f === 'volta') j.fuga += dt; if (j.escolhe) beirada = 0; if (semTrava && beirada && !P.esc) P.yaw -= beirada * 2.3 * dt; else if (semTrava && beirada) P.yaw -= beirada * 1.3 * dt; andar(dt); luta.passo(dt); treino.passo(dt);
    const naVila = VILA.includes(f); if (naVila) vila(dt); if (emCasa) { if (conversa && j.t > conversa.ate) segue(); depois.passo(dt); }
    cacs.forEach((k, i) => { k.o.visible = !naVila && !emCasa && !k.sumiu && !(chefe.ativo() && dist(k.o.position, P) > 40) || !i && depois.mostraCaca() || !i && f === 'vila' && j.men >= 7 || !i && f === 'abre' && abertura.guarda(); if (naVila) { if (k.o.visible) { if (f !== 'abre') k.ang += giro(k.ang, atras(k)) * Math.min(1, dt); corpo(k, dt, f === 'abre' ? 4 : dist(k.o.position, P), i); } return; } if (emCasa) { if (k.o.visible) corpo(k, dt, dist(k.o.position, P), i); return; } const d = pensa(k, dt, i); corpo(k, dt, d, i); luta.veste(k, dt, d); if (!k.apagado) min = Math.min(min, d); });
    { const d = chefe.passo(dt), k = chefe.K; if (k.o.visible) { corpo(k, dt, d, 0); luta.veste(k, dt, d); if (chefe.ativo()) min = Math.min(min, d); } }
    // o Acendedor é quem acende os lampiões da vila: quando o dele apaga, os outros vão junto, e ninguém vê porta nenhuma
    j.vilaE = mix(j.vilaE, f === 'volta' && chefe.K.apagado ? 1 : 0, Math.min(1, dt * 1.7)); mundo.escurece(j.vilaE);
    j.min = min; arredores(); if (conversa && ['ida', 'folha', 'volta'].includes(f) && j.t > conversa.ate) segue();
    // cada aviso da volta na hora em que serve: o facho quando um chega perto, a pedra quando sobra um respiro
    if (f === 'volta') { if (min < 16) lembrar('facho', av('facho'), 5, 40); if (j.fuga > 9 && j.brancos < 2) lembrar('sopro', av('sopro'), 6, 240); if (j.fuga > 12) lembrar('mica', av('mica'), 6, 240); }
    const dF = dist(FOLHA, P); planta.visible = dF < 45; // de longe a mata tampa
    if (f === 'ida') { if (dF < 2.4) { j.fase = 'folha'; j.rec = 0; botao(true); dica(av('fechada')); } }
    if (f === 'folha' && dF > 3.4) { j.fase = 'ida'; botao(false); dica(av('volta'), 3); }
    // a folha abre e ele comemora; um segundo de silêncio com o chão ficando cinza; ele entende; só aí as cabeças viram
    if (f === 'vira') { j.tf += dt; j.abriu = mix(j.abriu, 1, Math.min(1, dt * 2.2)); if (conversa && j.t > conversa.ate) segue(); if (j.vira === 1 && j.tf > 1) { j.vira = 2; conversar(FALAS.branca, () => { j.vira = 3; j.tf = 0; j.alarme = 1; som.alarme(); som.berrante(); dica(av('viraram'), N.corte + 2.2); j.corte = N.corte; j.corteK = cacs.filter((k) => !k.apagado).sort((a, b) => dist(a.o.position, P) - dist(b.o.position, P))[0]; }); }
      if (j.corte > 0) { j.corte -= dt; j.tf = 0; } /* enquanto a câmera mostra o mascarado virando, a mão espera */ // a mão desce até o pé, fecha no talo e volta com a folha
      if (j.vira === 3) { const u = j.pega = lim((j.tf - N.pega[0]) / N.pega[1], 0, 1); if (u > 0) { const k = Math.min(1, dt * 5), dx = P.x - FOLHA.x, dz = P.z - FOLHA.z, d = Math.hypot(dx, dz) || 1, q = mix(d, .95, k * .6); P.x = FOLHA.x + dx / d * q; P.z = FOLHA.z + dz / d * q; P.yaw += giro(P.yaw, Math.atan2(dx, dz)) * k; P.pitch = mix(P.pitch, u < .8 ? -.82 : -.1, k); mao.visible = true; mao.lamina.visible = u > .5; }
        if (u > .5 && !planta.colhida) { planta.mira(P.x, P.z); planta.colhe(true); plHalo.visible = false; veio = 1; som.pegar(); try { navigator.vibrate?.(25); } catch {} }
        if (u >= 1) { j.pega = 0; j.vira = 4; j.tf = 0; dica(av('semente'), 3.4); } }
      // a semente veio junto: de cabeça virada e tudo, ele para e planta antes de correr
      if (j.vira === 4) { const o = semente.planta(j.tf < .02 ? 0 : j.tf, (n) => { n ? som.folhagem() : som.pegar(); try { navigator.vibrate?.(15); } catch {} }); if (o) { const k = Math.min(1, dt * 6); P.yaw += giro(P.yaw, Math.atan2(P.x - o.x, P.z - o.z)) * k; P.pitch = mix(P.pitch, o.pitch, k); j.baixa = o.baixa; } else { j.alarme = 0; j.vira = 0; j.baixa = 0; comecaVolta(true); } } }
    if (f === 'pego') { j.tf += dt; if (j.tf > .75) $('preto').classList.add('on'); if (j.tf > 1.9) { comecaVolta(false); $('preto').classList.remove('on'); } }
    if (f === 'volta' && dist(CASA, P) < 2 && chefe.livre()) j.so ? acabar() : depois.chegar(); if (f === 'volta' && !chefe.K.apagado && dist(CASA, P) < 4) lembrar('portaAcesa', av('portaAcesa'), 5, 14);
  } else { cacs.forEach((k, i) => { k.o.visible = f === 'inicio' || !!j.so; corpo(k, dt, dist(k.o.position, P), i); }); chefe.passo(dt); }
  if (j.aula && (f === 'manha' || f === 'fim')) aula(dt); mexeGente(dt); visao.passo(dt); vida.passo(j.t, mundo.noite(), cena.fog.color, gente.ferreiro?.o.visible && gente.ferreiro.modelo ? 1 - (POVO[0].olha || 0) : 0, (f === 'manha' || f === 'fim') && !j.so ? .8 : mundo.noite()); { const larga = LARGOU.includes(f); if (larga !== fumo.sim) fumo.largou(fumo.sim = larga); } planta.abre(j.abriu || 0); planta.rotation.z = Math.sin(j.t * 1.1) * .012; plHalo.material.opacity = .4 + .15 * Math.sin(j.t * 2) + (j.abriu || 0) * .3; 
  for (const m of CINZA.value) if (m.w && m.z < m.alvo) m.z = Math.min(m.alvo, m.z + dt * 7);
  for (const s of nevoa) if (s.k > 0) { s.k -= dt * .55; s.position.addScaledVector(s.v, dt); s.v.multiplyScalar(Math.exp(-1.5 * dt)); s.scale.setScalar(.8 + (1 - s.k) * 3.2); s.material.opacity = Math.max(0, s.k) * .34; if (s.k <= 0) s.visible = false; }
  for (const s of PASSOS) { s.k = Math.max(0, s.k - dt * .55); s.material.opacity = s.k * s.k * lim(fechou * 2 - 1, 0, 1); s.visible = s.material.opacity > .01; }
  for (const L of LADOS) { L.k = Math.max(0, L.k - dt * 1.5); L.e.style.opacity = L.k.toFixed(2); }
  pingos.material.opacity = (f === 'manha' || f === 'fim') && !j.so ? 0 : (.62 + .25 * Math.sin(j.t * 2.4)) * (1 - fechou); // de manhã ninguém precisa se esconder: o brilho das moitas apaga
  // câmera de gente: respira, balança andando, abaixa na moita
  P.y = mix(P.y, pisoEm(P.x, P.z), Math.min(1, 12 * dt)); P.baixo = mix(P.baixo, P.esc ? 1 : j.fase === 'vira' ? .45 : .5 * (P.sentado || 0), 1 - Math.exp(-7 * dt)); P.bal = mix(P.bal || 0, P.anda, Math.min(1, 8 * dt)); j.sopro = Math.max(0, (j.sopro || 0) - dt * 1.6);
  const fx = P.passo * Math.PI / 1.9; cam.position.set(P.x + Math.cos(fx) * .025 * P.bal, P.y + 1.62 + (P.alto || 0) - (P.baque || 0) - P.baixo * .72 + Math.abs(Math.sin(fx)) * .055 * P.bal, P.z); const ar = j.puxa > 0 ? 1 - j.puxa / j.puxaT : 0, so = j.sopro || 0; j.ar = mix(j.ar || 0, ar, Math.min(1, dt * 14)); const tr = j.ar * j.ar * .011 + so * so * .03; cam.position.y += j.ar * .07 - so * .05;
  if (f === 'pego' && j.fase === 'pego' && j.quem) { /* no quadro em que você renasce não vale mais: isso largava o mascarado do seu lado, longe do posto dele */ const o = j.quem.o.position, k = Math.min(1, dt * 11); P.yaw += giro(P.yaw, Math.atan2(-(o.x - P.x), -(o.z - P.z))) * k; P.pitch = mix(P.pitch, Math.atan2(1.81 * (j.quem.tam || 1) - 1.62, 1.15), k); const d = dist(o, P) || 1; o.x = P.x + (o.x - P.x) / d * 1.15; o.z = P.z + (o.z - P.z) / d * 1.15; j.quem.ang = atras(j.quem); j.quem.o.rotation.y = j.quem.ang; }
  cam.rotation.set(P.pitch + j.ar * .07 - Math.sin(Math.min(1, so * 1.3) * Math.PI) * .06 + Math.sin(j.t * 1.5) * .003 + Math.sin(fx * 2) * .004 * P.bal + Math.sin(j.t * 51) * tr, P.yaw + Math.sin(j.t * .47) * .0022, Math.cos(fx) * .005 * P.bal + Math.sin(j.t * 43) * tr);
  { const g = luta.corpo(dt, impacto.I.menos); cam.position.y += g.y; cam.rotation.x += g.x; cam.rotation.z += g.z; }
  if (f === 'manha' || f === 'fim' && !j.so) depois.camera(cam); if (f === 'abre') abertura.camera(cam);
  // a luz saiu branca: a câmera larga a sua mão e mostra o mascarado mais perto virando pra você, de lampião vermelho. É aqui que quem joga vê a regra mudar
  if (f === 'vira' && j.corte > 0 && j.corteK) { const k = j.corteK, o = k.o.position, a = atras(k), u = 1 - j.corte / N.corte, tam = k.tam || 1, d = (2.7 - u * .7) * tam, y = altura(o.x, o.z); cam.position.set(o.x + Math.sin(a) * d + Math.cos(a) * .45, y + 1.38 * tam, o.z + Math.cos(a) * d - Math.sin(a) * .45); cam.lookAt(o.x, y + 1.5 * tam, o.z); }
  if (f === 'inicio') { const x = curva(6) - 1; cam.position.set(x, altura(x, 6) + 1.65, 6); cam.rotation.set(.015, .05 + Math.sin(j.t * .08) * .08, 0); }
  giroBase.copy(cam.rotation); if (teste) impacto.passo(dt); if (vivo) impacto.camera(cam.rotation);
  { const fv = (cam.aspect < 1 ? 84 : 70) + (P.abre = mix(P.abre || 0, P.corre ? 5 : 0, Math.min(1, dt * 4))) - j.ar * 13 + so * so * 15; if (Math.abs(cam.fov - fv) > .05) { cam.fov = fv; cam.updateProjectionMatrix(); } } balX *= Math.exp(-7 * dt); balY *= Math.exp(-7 * dt); mexerFolhas(dt); mao.position.y = -.27 - P.baixo * .22 - Math.abs(Math.sin(fx)) * .014 * P.bal; mao.position.x = .3 + Math.cos(fx) * .009 * P.bal; mao.position.z = -.56 + j.ar * .12 - so * .16; mao.position.x -= j.ar * .09; mao.position.y += j.ar * .06; mao.rotation.x = -.12 + j.ar * .25 - so * .5 + Math.sin(j.t * 47) * j.ar * .03; if (j.pega > 0) { const u = j.pega, g = u < .5 ? suave(u / .5) : 1 - suave((u - .5) / .5); mao.position.z -= g * .42; mao.position.y += g * .1; mao.position.x -= g * .16; mao.rotation.x -= g * .55; } { const l = luta.L, v = j.fase === 'volta'; naMao.passo(dt, { emPe: v && cam.aspect < 1, ferramenta: v && !(j.puxa > 0) ? l.tem[l.sel] : 'sopro', pinhoes: l.pinhoes, bebe: v && l.bebeT >= 0 ? l.bebeT / luta.LUTA_BEBE : -1 }); } sopro.passo(dt); for (const m of raizes) if (m.visible) { m.k += dt; const u = lim(m.k / .28, 0, 1), some = lim((m.dura - m.k) / .5, 0, 1); m.geometry.setDrawRange(0, Infinity); m.material.emissiveIntensity = .9 * some; m.scale.y = 1; crescer(m, u); if (m.k > m.dura) m.visible = false; }
  if (emCasa || f === 'fim' && !j.so) ; else if (mao.visible && (j.fase !== 'vira' || planta.colhida)) { cam.updateMatrixWorld(); veio *= Math.exp(-dt * 2.4); // até ele pegar, a luz fica no pé; pegou, ela vem pra mão num clarão que assenta
    luzFolha.position.set(.1, .1, -.35).applyMatrix4(cam.matrixWorld); luzFolha.distance = 5; luzFolha.intensity = (.5 + 2 * veio) * (1 - fechou * .8); } else { const l = PLANTA.lume; luzFolha.position.set(FOLHA.x, FOLHA.y + l.altura, FOLHA.z); luzFolha.distance = l.alcance; luzFolha.intensity = mix(...l.forca, j.abriu || 0); }
  if (f === 'abre') { luzFolha.color.set(BREU); luzFolha.intensity = 0; abertura.sopra(); }
  if (f === 'vila') { const l = j.luzM || 0; luzFolha.color.set(l > .02 ? BREU : VERDE_FOLHA); if (l > .02) { luzFolha.position.copy(luzinha.position); luzFolha.position.y += .25; luzFolha.distance = 4.5; luzFolha.intensity = 2.6 * l; } }
  { const al = VILA.includes(f) && !(f === 'noite' && j.cena > 0) ? f === 'casa' || f === 'abre' ? .84 : j.soube ? .95 : .9 : 1.18; j.h = f === 'fim' && !j.so ? j.h : al === 1.18 || !vivo ? 1.18 : j.h + lim(al - j.h, -dt * .012, dt * .012); if (emCasa) j.h = depois.hora(); mundo.aurora((f === 'manha' || f === 'fim') && !j.so ? 1 : 0); if (f === 'abre') j.h = abertura.noite() ? 1.18 : .84; /* o quadro da Vigília é de noite */ } mundo.luz(j.h, cam.position, meio); mundo.anima(j.t); acende();
  j.podeCatar = f === 'ida' || f === 'volta'; lembrancas.passo(dt, ['ida', 'folha', 'vira', 'volta', 'pego'].includes(f));
  if (!vivo) return;
  // medo: grilo cala, coração sobe, borda fecha
  $('ar').style.opacity = Math.max(j.ar * .95, 0).toFixed(2); $('ar').style.transform = `scale(${(1.5 - j.ar * .5).toFixed(3)})`; $('bafo').style.opacity = (so > .05 ? Math.min(1, so * 1.1) * .8 : 0).toFixed(2); $('bafo').style.transform = `scale(${(.35 + (1 - so) * 2.1).toFixed(3)})`;
  const cacada = cacs.some((k) => k.est === 'corre'), med = f === 'volta' ? lim(1 - min / 13, 0, 1) * .7 + (cacada ? .4 : 0) : f === 'ida' ? lim(1 - min / 9, 0, 1) * .4 : f === 'pego' ? 1 : f === 'radio' ? .3 : VILA.includes(f) || emCasa ? 0 : .2; j.medo = mix(j.medo, med, Math.min(1, dt * 3)); $('medo').style.opacity = (.25 + j.medo * .55).toFixed(2); $('clarao').style.opacity = (lim((j.sopro || 0) - .45, 0, 1) * .75).toFixed(2);
  bat += dt * (.85 + j.medo * 1.2); if (bat > 1) { bat = 0; if (j.medo > .12) som.coracao(j.medo); } if (++tq % 15 === 0) som.clima({ noite: lim((j.h - .8) / .3, 0, 1), fogo: lim(1 - Math.hypot(P.x - ALDEIA.x, P.z - ALDEIA.z) / 12, 0, 1), tensao: VILA.includes(f) || emCasa && f !== 'radio' ? 0 : .1 + j.medo * .8, silencio: j.medo > .3 || ['quieto', 'radio', 'conta'].includes(f) });
  // lume: quanto você tem e quanto falta pra próxima lembrança
  { const e = $('lume'), on = ['ida', 'folha', 'volta'].includes(f) && j.lume > 0; if (e.hidden === on) e.hidden = !on; if (on) { const c = lembrancas.custo(), tx = j.lume >= c ? `Lume ${j.lume}: descansa pra lembrar` : `Lume ${j.lume} de ${c}`, s = e.lastElementChild; if (s.textContent !== tx) s.textContent = tx; if (j.brilha) { j.brilha = 0; e.classList.remove('novo'); void e.offsetWidth; e.classList.add('novo'); } } }
  { const e = $('olho'), on = f === 'volta'; if (e.hidden === on) e.hidden = !on; if (on) { let s = 0, viu = false; for (const k of cacs) { if (k.apagado) continue; if (['corre', 'avisa', 'golpe', 'recupera'].includes(k.est)) viu = true; s = Math.max(s, k.sus || 0); } const a = viu ? 2 : Math.round(Math.min(1, s) * 8) / 8; if (a !== j.olhoA) { j.olhoA = a; e.style.setProperty('--a', Math.min(1, a)); e.className = viu ? 'viu' : s > .12 ? 've' : ''; e.lastElementChild.textContent = viu ? 'te viu' : s > .12 ? 'te percebendo' : ''; } } }
  if (VILA.includes(f) || emCasa) { const t = j.escolhe ? '' : conversa || f === 'abre' ? 'Seguir' : f === 'remedio' && j.cena === 3 ? 'Soprar' : j.men === 5 && podeAr() ? 'Soprar ' : j.perto && j.treino !== 1 && resta(j.perto).length ? 'Perguntar' : ''; /* depois da cena da menina o botão some: tecla só aparece quando serve */ if (t !== j.rot) { j.rot = t; $('sopra').hidden = $('carga').hidden = !t; $('sopra').textContent = t.trim(); $('sopra').disabled = false; $('carga').firstElementChild.textContent = t === 'Soprar ' ? 'Botão direito' : 'Clique'; $('carga').lastElementChild.textContent = t === 'Soprar ' ? 'sopra' : t === 'Soprar' ? 'e segura pra soprar a brasa' : t.toLowerCase(); $('carga').classList.remove('off'); } }
  else if (j.botao) { const R = luta.rotulo(), ch = R.t + R.d + j.fase; if (ch !== j.rot) { j.rot = ch; $('sopra').textContent = R.t; $('sopra').disabled = R.off; $('carga').firstElementChild.textContent = 'Botão direito'; $('carga').lastElementChild.textContent = R.d; $('carga').classList.toggle('off', R.off); } }
  // marca laranja no rumo: em cima do lugar, ou grudada na beirada se tá fora da vista. Lutando com o Acendedor, ela só diz pra que lado ele foi: na tua frente, some, pra não tapar a máscara
  if (f === 'ida') for (let i = CAMINHO.length - 2; i >= j.passoC; i--) if (dist(CAMINHO[i], P) < 6) { j.passoC = i + 1; break; }
  const duelo = f === 'volta' && chefe.ativo(), resto = f === 'vila' && !j.soube && j.treino !== 1 ? faltam() : []; { const fp = f === 'vila' && j.pecas === 1 && j.treino !== 1 ? faltaPeca() : []; rumo.objetivo(chaveRumo(), f === 'vila' && j.treino === 1 ? treino.rumo()[1] : fp.length && fp.length < 3 ? 'Falta ' + fp.map((q) => q.nome).join(' e ') : fp.length || f === 'vila' && j.pecas === 1 ? undefined : resto.length && resto.length < 3 ? AINDA(resto.map((q) => q.id)) : undefined); }
  rumo.passo(dt, caminhoDe, duelo || !!conversa || !!j.escolhe || P.esc || !SOLTO.includes(f));
  { const m = rumo.falta(), t = m > 6 && !duelo && ['vila', 'ida', 'volta'].includes(f) ? `${Math.round(m)} m` : '', s = $('rumo').lastElementChild; if (s.textContent !== t) s.textContent = t; }
  let al = alvoDe(); if (al && al !== CASA && !duelo && !emCasa && naToca(P) !== naToca(al)) al = naToca(P) ? SAIDA : dist(CASA, P) < 1.7 ? al : CASA; if (f === 'vila' && j.treino === 1 && luta.L.alvoT > 0) al = null; /* a barra da chama já aponta o pião */ $('rumo').style.display = al ? '' : 'none'; if (al) { cam.updateMatrixWorld(); const a = rumoDe(al), meio = Math.atan(meiaAlt * cam.aspect); let x, y; if (Math.abs(a) < meio * .94) { if (duelo) $('rumo').style.display = 'none'; tmp.set(al.x, pisoEm(al.x, al.z) + (al.alto ?? 2.6), al.z).project(cam); x = lim(tmp.x, -.94, .94); y = lim(tmp.y, -.8, .8); } else { x = a > 0 ? 1 : -1; y = .16; } /* um pouco acima do meio: não cai em cima da legenda */ const lado = Math.abs(x) === 1 ? (x > 0 ? 'dir' : 'esq') : ''; if ($('rumo').className !== lado) $('rumo').className = lado; /* fora da tela, o losango vira seta: é pra virar pra lá */ $('rumo').style.transform = `translate(${lim((x + 1) / 2 * innerWidth, 34, innerWidth - 34).toFixed(1)}px,${Math.max(innerWidth > 480 ? 74 : f === 'volta' ? 190 : 124, (1 - y) / 2 * innerHeight).toFixed(1)}px)`; } // nunca por cima do objetivo e das barras
}

// ---------- controles ----------
// se o navegador não deixar prender o mouse, ele olha mexendo o ponteiro, e a beirada da tela continua girando
let presoEm = 0, cheiaMudou = -1e9, mexeu = 0, preso = false, semTrava = false, beirada = 0, ux0 = null, uy0 = null, pediuEm = -1e9;
const JOGANDO = () => !pausado && !j.escolhe && !['inicio', 'fim', 'manha'].includes(j.fase);
const travar = () => { if (document.body.classList.contains('dedo') || teste) return; const falhou = () => { if (!document.pointerLockElement) semTrava = true; }; pediuEm = performance.now(); try { if (!$('c').requestPointerLock) return falhou(); const p = $('c').requestPointerLock(); p?.catch?.(falhou); setTimeout(() => { if (!document.pointerLockElement && !pausado && !j.escolhe) falhou(); }, 700); } catch { falhou(); } };
document.addEventListener('pointerlockchange', () => { const on = document.pointerLockElement === $('c'); if (!on && preso && !pausado && !j.escolhe && !['inicio', 'abre', 'fim', 'manha'].includes(j.fase)) { if (mexeu < 3 || performance.now() - Math.max(presoEm, cheiaMudou) < 5000) semTrava = true; else pausar(true); } preso = on; if (on) { presoEm = performance.now(); mexeu = 0; semTrava = false; beirada = 0; } });
// a pausa é o mapa: pra onde ir, por quê, e o que aconteceu até aqui
function pausar(v) { pausado = v; $('pausa').hidden = !v; document.body.classList.toggle('pausado', v); v ? $('pe').before($('som'), $('cheia')) : document.querySelector('.cantos').append($('som'), $('cheia')); // no mapa, os ajustes ficam todos juntos
  if (v) rumo.abre(alvoDe(true)); else rumo.acende(LINHA.novo); for (const k in tecla) tecla[k] = 0; $('correr').classList.remove('on'); dedo.x = dedo.y = 0; if (v) som.dorme(); else { som.acorda(); ultimo = 0; travar(); } }
const olhar = (dx, dy, s) => { if (pausado || !['casa', 'vila', 'noite', 'ida', 'folha', 'vira', 'volta', 'remedio', 'bebe', 'quieto', 'radio', 'conta'].includes(j.fase) || j.escolhe) return; const k = P.esc ? .7 : 1; P.yaw -= dx * s * k; P.pitch = lim(P.pitch - dy * s * k, -1.3, 1.3); balX = lim(balX - dx * .0011, -.16, .16); balY = lim(balY + dy * .0011, -.12, .12); };
addEventListener('mousemove', (e) => { if (preso && ++mexeu) return j.escolhe ? j.mexe(lim(e.movementX, -200, 200), lim(e.movementY, -200, 200)) : olhar(lim(e.movementX, -200, 200), lim(e.movementY, -200, 200), .0021); if (ux0 !== null && semTrava) olhar(e.clientX - ux0, e.clientY - uy0, .0042); ux0 = e.clientX; uy0 = e.clientY; const x = e.clientX / innerWidth; beirada = x > .9 ? (x - .9) * 10 : x < .1 ? (x - .1) * 10 : 0; });
document.addEventListener('mouseleave', () => { ux0 = null; beirada = 0; });
addEventListener('pointerdown', (e) => { const d = e.pointerType !== 'mouse'; if (document.body.classList.contains('dedo') !== d) document.body.classList.toggle('dedo', d); if (d) { beirada = 0; ux0 = null; if (e.isPrimary) soltaDedos(); } }, true);
const toques = {}; let noBotao = null, noBater = null;
// dedo novo com a tela vazia: se sobrou algum preso (a tela cheia às vezes engole o soltar), esquece ele
function soltaDedos() { for (const i in toques) delete toques[i]; dedo.x = dedo.y = 0; $('pau').hidden = true; noBotao = noBater = null; tecla.sopra = tecla.esq = 0; }
// mouse: cada botão avisa por conta própria (o pointerdown só avisa o primeiro botão apertado)
$('c').addEventListener('mousedown', (e) => { e.preventDefault(); $('c').focus(); if (document.body.classList.contains('dedo') || ['inicio', 'fim'].includes(j.fase) || pausado) return; if (j.escolhe) { if (preso && e.button === 0) j.confirma(); return; } if (!preso && !semTrava) return travar(); if (!preso && performance.now() - pediuEm > 1200) travar(); /* o navegador soltou o mouse (tela cheia entrando, Esc, aviso): o clique vale e tenta prender de novo */ tecla.clique = 1; if (e.button === 2) agir(); else if (e.button === 0) { tecla.esq = 1; esquerdo(); } });
addEventListener('mouseup', (e) => { if (!e.buttons) tecla.clique = 0; if (e.button === 0) tecla.esq = 0; });
// a rodinha troca a ferramenta e não rola a página (nas telas de texto ela continua rolando)
addEventListener('wheel', (e) => { if (['inicio', 'fim'].includes(j.fase) || pausado) return; e.preventDefault(); if (Math.abs(e.deltaY) > 1 && performance.now() - (j.rodou || 0) > 140) { j.rodou = performance.now(); j.escolhe ? j.roda(Math.sign(e.deltaY)) : luta.troca(e.deltaY); } }, { passive: false });
$('c').addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; e.preventDefault(); if (j.fase === 'abre') return abertura.passa(); const anda = e.clientX < innerWidth * .45 && !Object.values(toques).some((t) => t.anda); toques[e.pointerId] = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, anda }; if (anda) { $('pau').hidden = false; $('pau').style.left = e.clientX + 'px'; $('pau').style.top = e.clientY + 'px'; $('pau').firstElementChild.style.transform = ''; } });
addEventListener('pointermove', (e) => { const t = toques[e.pointerId]; if (!t) return; if (t.anda) { const dx = e.clientX - t.x0, dy = e.clientY - t.y0, d = Math.hypot(dx, dy), k = Math.min(1, 52 / (d || 1)); dedo.x = dx * k / 52; dedo.y = dy * k / 52; $('pau').firstElementChild.style.transform = `translate(${dx * k}px,${dy * k}px)`; } else olhar(e.clientX - t.x, e.clientY - t.y, .0055); t.x = e.clientX; t.y = e.clientY; });
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, (e) => { if (e.pointerType === 'mouse') tecla.clique = 0; if (e.pointerId === noBotao) { noBotao = null; tecla.sopra = 0; } if (e.pointerId === noBater) { noBater = null; tecla.esq = 0; } if (toques[e.pointerId]?.anda) { dedo.x = dedo.y = 0; $('pau').hidden = true; } delete toques[e.pointerId]; });
$('sopra').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); noBotao = e.pointerId; tecla.sopra = 1; agir(); });
$('pular').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); pular(); }); for (const [id, f] of [['bater', (e) => { noBater = e.pointerId; tecla.esq = 1; luta.bater(); }], ['trocar', () => luta.troca(1)], ['usarT', () => usar()]]) $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (!pausado) f(e); }); $('correr').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); tecla.corre = tecla.corre ? 0 : 1; $('correr').classList.toggle('on', !!tecla.corre); });
// tem teclado de tablet que não diz qual tecla é, só a letra
const LETRA = { ' ': 'Space', shift: 'ShiftLeft', arrowup: 'ArrowUp', arrowdown: 'ArrowDown', arrowleft: 'ArrowLeft', arrowright: 'ArrowRight', tab: 'Tab', 1: 'Digit1', 2: 'Digit2', 3: 'Digit3', 4: 'Digit4' }, qualTecla = (e) => { if (e.code && e.code !== 'Unidentified') return e.code; const k = String(e.key || '').toLowerCase(); return LETRA[k] || (/^[a-z]$/.test(k) ? 'Key' + k.toUpperCase() : k); };
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('keydown', (e) => { const cod = qualTecla(e); if (/^(Arrow|Space)/.test(cod) && e.target.tagName !== 'BUTTON') e.preventDefault(); if (!pausado && !j.escolhe) tecla[cod] = 1; if (e.repeat) return; if (!['Tab', 'Enter'].includes(e.key)) document.body.classList.remove('dedo'); if (j.escolhe) return naEscolha(cod, e); if (cod === 'Space' && e.target.tagName !== 'BUTTON') pular(); if (cod === 'KeyE') usar(); if (cod === 'KeyQ' && !pausado && !conversa && SOLTO.includes(j.fase)) dica(av('semPrancha'), 2.5); if (cod === 'KeyM') $('som').click();   if (cod === 'KeyP' || cod === 'Tab') { if (pausado) { e.preventDefault(); pausar(false); } else if (!['inicio', 'abre', 'fim', 'manha'].includes(j.fase)) { e.preventDefault(); pausar(true); if (document.pointerLockElement) document.exitPointerLock(); } } });
function naEscolha(cod, e) { const n = /^(?:Digit|Numpad)([1-4])$/.exec(cod); if (n) return j.escolhe(n[1] - 1); const d = { KeyW: -1, KeyA: -1, ArrowUp: -1, ArrowLeft: -1, KeyS: 1, KeyD: 1, ArrowDown: 1, ArrowRight: 1 }[cod]; if (d) j.roda(d); else if (['KeyE', 'Enter', 'Space'].includes(cod)) { e.preventDefault(); j.confirma(); } }
addEventListener('keyup', (e) => { tecla[qualTecla(e)] = 0; }); addEventListener('blur', () => { for (const k in tecla) tecla[k] = 0; });
let mudo = busca('primeira-noite-mudo') === '1'; const somT = () => { $('som').textContent = mudo ? 'Sem som' : 'Som ligado'; }; somT(); const liga = () => { som.ligarSom(); som.volume(!mudo); };
$('som').onclick = () => { mudo = !mudo; guarda('primeira-noite-mudo', mudo ? '1' : '0'); liga(); somT(); $('som').blur(); };
// tela cheia: no toque entra sozinha ao começar; o botão some quando já tá cheia, quando veio do ícone da tela do celular ou quando o aparelho não deixa
const raiz = document.documentElement, pedeCheia = raiz.requestFullscreen || raiz.webkitRequestFullscreen, cheiaEm = () => document.fullscreenElement || document.webkitFullscreenElement, doIcone = ['fullscreen', 'standalone'].some((m) => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone === true;
const podeCheia = !!pedeCheia && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled) !== false && !doIcone, vejaCheia = () => { $('cheia').hidden = !podeCheia || !!cheiaEm(); };
function encher() { if (!podeCheia || cheiaEm()) return; try { pedeCheia.call(raiz, { navigationUI: 'hide' })?.catch?.(() => {}); } catch {} }
for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => { cheiaMudou = performance.now(); vejaCheia(); setTimeout(() => { if (!preso && JOGANDO()) travar(); }, 350); }); // a tela cheia entrando derruba o pedido de prender o mouse: pede de novo
vejaCheia(); $('cheia').onclick = (e) => { e.currentTarget.blur(); encher(); };
if (matchMedia('(any-pointer:coarse)').matches) for (const b of ['jogar', 'denovo', 'sofuga', 'seguir']) $(b).addEventListener('click', encher);
$('jogar').onclick = $('denovo').onclick = (e) => { e.currentTarget.blur(); if (mede) nova(true); else if (location.hash.startsWith('#remedio')) soFim(); else comecar(); }; $('sofuga').onclick = (e) => { e.currentTarget.blur(); nova(); }; $('seguir').onclick = (e) => { e.currentTarget.blur(); pausar(false); }; $('mapaT').onclick = (e) => { e.currentTarget.blur(); if (JOGANDO()) pausar(true); };
{ const I = impacto.I, e = $('treme'), diz = () => { e.textContent = `Tremor da câmera: ${I.menos ? 'pouco' : 'normal'}`; }; I.menos = busca('pytuna-tremor') === 'pouco'; diz(); e.onclick = () => { I.menos = !I.menos; guarda('pytuna-tremor', I.menos ? 'pouco' : 'normal'); diz(); e.blur(); }; }
document.addEventListener('visibilitychange', () => { ultimo = 0; if (document.hidden) som.dorme(); else if (!pausado) som.acorda(); });
if (matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches) document.body.classList.add('dedo');

// ---------- fluidez: desce a qualidade sozinho (igual ao jogo) ----------
// por nível: nitidez, tamanho da sombra, alcance da mata cheia, sem alisar, com acabamento, segundos entre uma sombra e outra, até onde tem árvore
const NIVEIS = [[1.25, 2048, 1, 0, 1, .1, 150], [1, 2048, 1, 0, 1, .16, 150], [1, 1024, .6, 0, 1, .35, 125], [.95, 1024, .6, 1, 1, .5, 110], [.8, 1024, .6, 1, 1, .8, 100], [.8, 1024, .6, 1, 0, 1.2, 90], [.62, 1024, .5, 1, 0, 2, 80], [.5, 512, .35, 1, 0, 6, 65]]; let nivel = 0, somb = 2048, alc = '';
addEventListener('resize', ajustar); ajustar(); imagem.testar();
function aplicar(n) {
  nivel = lim(n, 0, NIVEIS.length - 1); const [ni, so, al, le, ac, ri, fu] = NIVEIS[nivel]; nitidez = Math.min(devicePixelRatio || 1, ni); if (so !== somb) mundo.sombra(somb = so); if (`${al} ${fu}` !== alc) { alc = `${al} ${fu}`; mundo.alcance(al, fu); } mundo.ritmo(ri); imagem.leve(!!le); imagem.simples(!ac); vida.leve(nivel >= 5);
  for (const k of [...cacs, chefe.K]) k.o.traverse((o) => { if (o.isMesh) { o.userData.fazS ??= o.castShadow; o.castShadow = o.userData.fazS && nivel < 2; } }); ajustar(); // com a sombra lenta, a do caçador andaria aos pulos
}
// mede em blocos de um segundo e pouco. Tranco feio (mais de 70 ms) desce dois de uma vez, sem esperar
const md = { pula: 1200, q: [], soma: 0, antes: 0, base: 0, emVao: 0, chega: false };
function medir(ms) {
  const m = md; if (m.pula > 0) { m.pula -= ms; return; } m.q.push(ms); m.soma += ms; const n = m.q.length; if (n < 6 || n < 45 && m.soma < 1400) return;
  const l = [...m.q].sort((a, b) => a - b), p = l[Math.floor(n * .73)], meio = l[n >> 1]; m.q = []; m.soma = 0; const desce = (k) => { m.antes = p; aplicar(nivel + k); m.pula = 500; guarda('primeira-noite-nivel-2', nivel); };
  if (meio > 70 && nivel < NIVEIS.length - 1) { m.emVao = 0; m.chega = false; return desce(2); } if (m.chega) return;
  if (m.antes) { if (p > m.antes * .92) { if (++m.emVao >= 2) { aplicar(m.base); m.chega = true; guarda('primeira-noite-nivel-2', nivel); return; } } else m.emVao = 0; m.antes = 0; }
  if (p > 23 && nivel < NIVEIS.length - 1) { if (!m.emVao) m.base = nivel; desce(1); }
}
let ultimo = 0; function quadro(agora) { requestAnimationFrame(quadro); const cru = ultimo ? agora - ultimo : 16; ultimo = agora; if (pausado) return; medir(cru); if (sobe.length) r.initTexture(sobe.shift());   // o relógio do jogo: congela um instante na pancada, atrasa na hora certa e quase para enquanto você escolhe no meio da mata. O tremor assenta no tempo de verdade
  const real = Math.min(.5, cru / 1000); impacto.passo(Math.min(.05, real)); const vel = impacto.tempo(real); if (!vel) { cam.rotation.copy(giroBase); impacto.camera(cam.rotation); return ver(); }
  let s = real * vel * (j.escolhe && ['ida', 'volta'].includes(j.fase) ? .02 : 1); while (s > .05) { atualizar(.05, true); s -= .05; if (pausado) return; } atualizar(s); ver(); }
// painel do #fluidez: qualidade travada no nível 1 e um número por segundo
if (mede) { md.chega = true; const c = document.createElement('div'); c.style.cssText = 'position:fixed;left:16px;top:96px;font-weight:700;pointer-events:none;text-shadow:0 1px 4px #000'; document.body.append(c); let n = 0, de = 0, soma = 0, segs = 0; const conta = (t) => { requestAnimationFrame(conta); if (pausado || j.fase === 'inicio' || document.hidden) { de = 0; return; } if (!de) { de = t; n = 0; return; } n++; if (t - de >= 1000) { const f = n * 1000 / (t - de); segs++; if (segs > 3) soma += f; c.textContent = `${cacs[0].modelo ? 'corpo novo' : 'boneco antigo'}: ${f.toFixed(0)} por segundo, média ${segs > 3 ? (soma / (segs - 3)).toFixed(1) : '...'}`; de = t; n = 0; } }; requestAnimationFrame(conta); }
const ver = () => { const some = j.fase === 'vira' && j.corte > 0 ? cam.children.filter((c) => c.visible) : []; for (const c of some) c.visible = false; imagem.desenhar(cena, cam, 1, mundo.sol, 0); for (const c of some) c.visible = true; };
{ const n = mede ? 2 : busca('primeira-noite-nivel-2'); aplicar(n !== null ? +n - 1 : matchMedia('(any-pointer:coarse)').matches ? 2 : 0); }
P.x = curva(6); P.z = 6; poePosto(); cacs[0].o.position.set(curva(-5) + 3.4, 0, -5); cacs[0].ang = atras(cacs[0]); atualizar(.016);
// ensaio: desenha uma vez tudo o que ainda vai aparecer (caçador, raiz, rádio, brasa), pra não engasgar na hora
{ const antes = []; cena.traverse((o) => { if (o.isLight) return; antes.push([o, o.visible, o.frustumCulled]); if (!o.isMesh || o.geometry.attributes.position) o.visible = true; o.frustumCulled = false; }); try { mundo.refaz(); ver(); } catch (e) { console.warn('ensaio', e); } for (const [o, v, f] of antes) { o.visible = v; o.frustumCulled = f; } mundo.refaz(); try { ver(); } catch {} } // e desenha de novo do jeito certo: é esse que fica atrás da tela inicial enquanto os modelos chegam
// segundo ensaio: os modelos chegam depois do primeiro, e a pintura deles subia pra placa bem na hora em que a pessoa via (o Acendedor surgia com um tranco). Agora sobe uma por quadro, assim que chega, e o desenho deles já fica montado
const sobe = [], esquenta = () => { cena.traverse((o) => { for (const m of [].concat(o.material || [])) for (const k in m) { const x = m[k]; if (x && x.isTexture && x.image && !r.properties.get(x).__webglTexture && !sobe.includes(x)) sobe.push(x); } }); imagem.preparar(cena, cam); };
{ let espera = 0; const logo = () => { clearTimeout(espera); espera = setTimeout(esquenta, 300); }; T.DefaultLoadingManager.onLoad = logo; logo(); }
$('c').addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!document.hidden) guarda('pytuna-pintura', 512); guarda('primeira-noite-nivel-2', Math.min(NIVEIS.length - 1, nivel + 2)); pausado = true; $('pausa').hidden = false; $('pausa').querySelector('p').textContent = 'O aparelho ficou sem memória pro 3D. Recarrega a página: vai abrir mais leve.'; $('seguir').textContent = 'Recarregar'; $('seguir').onclick = () => location.reload(); });
// a avó é a primeira coisa que se vê: o jogo só abre com ela pronta (ou depois de 15 segundos, se a rede não deixar: aí fica o boneco de código)
if (vestidos.length) { $('jogar').textContent = 'Chamando a vila…'; await Promise.race([Promise.all(vestidos), new Promise((ok) => setTimeout(ok, 15000))]); }
$('jogar').disabled = false; $('jogar').textContent = 'Jogar'; voz.carregarVozes();
if (teste) window.J = { fumo, visao, lembra, semente, sopro, manga, MANGA, PECAS, empurra, naCasa, trilho, caminho: caminhoDe, sobe, esquenta, lampiao, vestir, solto: (v) => { semTrava = v; }, chefe, luta, treino, VELHO, esquerdo, agir, usar, espalha, LADOS, depois, soFim, voz, som, imagem, cena, CARRO, PRANCHA, NIVEIS, pular, j, P, N, cacs, MOITAS, RONDA, FOLHA, planta, CASA, tecla, atualizar, ver, nova: () => nova(true), comecar: () => comecar(true), comecarDaAbertura: () => { jogadas = 0; comecar(); }, soFuga: () => nova(), falar, pausar, resta, conversando: () => !!conversa, abertura, rumo, lembrancas, impacto, gente, POVO, soprar, comecaVolta, MENINA, M_ESPERA, VOVO, poeVo, noChao, ar, luzinha, LARC, TRAVA, comecaTrava, r, cam, mundo, aplicar, dist };
else requestAnimationFrame(quadro);
