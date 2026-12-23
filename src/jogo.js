// Regras do jogo. Os números que mudam a sensação estão todos aqui em cima.
import * as T from '../lib/three.js';
import { criarMundo, altura, curva, LUGAR, ALDEIA, LAR } from './mundo.js';
import { carregarTexturas } from './pintura.js';
import { criarMateriais, peca, lanterna, naMao } from './lanterna.js';
import { criarFiguras } from './figuras.js';
import { criarImagem } from './imagem.js';
import { criarVeiculos, RODA } from './veiculos.js';
import * as som from './som.js';

const AJUSTE = {
  dia: 175,            // segundos de sol
  tocha: 30,           // segundos de tocha depois que escurece
  andar: 3.7, correr: 6.4,
  pulo: 4.7, peso: 13.5,   // força do pulo e da queda (dá uns 80 cm)
  gasta: .17,          // quanto a chama perde por segundo correndo
  volta: .07, parado: .28, // quanto ela recupera andando e parado
  veado: .13, coruja: .24, // quanto a chama perde por segundo se você corre perto do veado ou encara a coruja
  escuro: 11,          // segundos no escuro até o apagão
};
const $ = (i) => document.getElementById(i), V = (x, y, z) => new T.Vector3(x, y, z), lim = (v, a, b) => Math.min(b, Math.max(a, v));
const teste = location.hash === '#teste';
let atalho = location.hash === '#noite'; // link de teste: começa direto de noite, com a lanterna montada. Vale uma vez por visita

// alguns navegadores (o de dentro do Instagram, aparelho antigo) não abrem 3D: avisa em vez de ficar preso no "Preparando"
let r; try { r = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: teste }); }
catch (e) { $('comecar').hidden = true; $('resumo').textContent = 'Esse navegador não conseguiu abrir o 3D do jogo. Copia o link e abre no Chrome. Se já tá no Chrome, tenta em outro aparelho.'; throw e; }
r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.32; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
const cena = new T.Scene(), cam = new T.PerspectiveCamera(68, 1, .09, 400); cam.rotation.order = 'YXZ'; cena.add(cam);
let nitidez = Math.min(devicePixelRatio || 1, 1.25);
const imagem = criarImagem(r);
const ajustar = () => { r.setPixelRatio(nitidez); r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 82 : 68; cam.updateProjectionMatrix(); imagem.ajustar(); };
addEventListener('resize', ajustar);

let tx; try { tx = await carregarTexturas((k) => { $('comecar').textContent = `Carregando ${Math.round(k * 100)}%`; }); } catch (e) { $('comecar').textContent = 'Não carregou. Recarrega a página.'; throw e; }
const mundo = criarMundo(cena, tx), mats = criarMateriais(mundo.tx), mao = naMao(cam, mats), figuras = criarFiguras(cena);
ajustar(); imagem.testar(); const podeAcabar = imagem.ligada;
// reflexo de céu e fogo pros metais e pra cerâmica
const brilhosos = [mundo.mat.ouro, mundo.mat.cer, mats.cer, mats.cobre, mats.espelho, mats.pele];
{ const e = new T.Scene(), g = new T.SphereGeometry(10, 24, 16), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new T.Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10; a.set(0x3a2a1c).lerp(new T.Color(y > .15 ? 0xb4b8c4 : 0xffc98a), T.MathUtils.smoothstep(y, -.15, .25)); c.set([a.r, a.g, a.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); e.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  for (const [x, y, z, w, k] of [[-6, 2, -4, 2.4, 9], [5, 4, 3, 1.5, 6], [0, -3, -6, 3, 2]]) { const q = new T.Mesh(new T.PlaneGeometry(w, w), new T.MeshBasicMaterial({ color: new T.Color(k, k * .7, k * .42), side: T.DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); e.add(q); }
  const pm = new T.PMREMGenerator(r), env = pm.fromScene(e, .02).texture; for (const m of brilhosos) { m.envMap = env; m.needsUpdate = true; } }
// se o jogo ficar lento, ele mesmo vai baixando a qualidade, um degrau por vez
// [nitidez, sombra, até onde a mata é detalhada, imagem leve, acabamento]
const NIVEIS = [[1.25, 2048, 1, 0, 1], [1, 2048, 1, 0, 1], [1, 1024, .6, 0, 1], [.95, 1024, .6, 1, 1], [.8, 1024, .6, 1, 1], [.8, 1024, .6, 1, 0], [.62, 1024, .6, 1, 0]];
let nivel = 0, somb = 2048, alc = 1;
const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, busca = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
function aplicar(n) {
  nivel = lim(n, 0, NIVEIS.length - 1); const [ni, so, al, le, ac] = NIVEIS[nivel]; nitidez = Math.min(devicePixelRatio || 1, ni);
  if (so !== somb) mundo.sombra(somb = so); if (al !== alc) mundo.alcance(alc = al); imagem.leve(!!le); imagem.ligada = podeAcabar && !!ac; ajustar();
}
// mede de 45 em 45 quadros e ignora os primeiros depois de cada troca. Desce até ficar liso; se descer duas vezes não adiantou (aparelho travado em 30, economia de bateria), volta
const medidor = { pula: 90, q: [], antes: 0, base: 0, emVao: 0, chega: false };
function medir(ms) {
  const m = medidor; if (m.chega || ms > 200) return; if (m.pula > 0) { m.pula--; return; } m.q.push(ms); if (m.q.length < 45) return;
  const p = m.q.sort((a, b) => a - b)[33]; m.q = [];
  if (m.antes) { if (p > m.antes * .92) { if (++m.emVao >= 2) { aplicar(m.base); m.chega = true; guarda('primeira-noite-nivel', nivel); return; } } else m.emVao = 0; m.antes = 0; }
  if (p > 23 && nivel < NIVEIS.length - 1) { if (!m.emVao) m.base = nivel; m.antes = p; aplicar(nivel + (p > 45 && !m.emVao ? 2 : 1)); m.pula = 30; guarda('primeira-noite-nivel', nivel); }
}

// peças no mundo
const NOMES = { mica: 'folhas de mica', pavio: 'corda de algodão', espelho: 'espelho de cobre' }, pecas = {};
for (const n of ['mica', 'pavio', 'espelho']) {
  const g = new T.Group(), o = peca(n, mats), p = LUGAR[n]; o.scale.setScalar(1.7); g.add(o); g.position.set(p.x, altura(p.x, p.z) + .62, p.z); cena.add(g);
  const toco = mundo.poe(new T.CylinderGeometry(.34, .42, .5, 11), mundo.mat.casca, cena, p.x, altura(p.x, p.z) + .2, p.z); toco.castShadow = true;
  const b = new T.Sprite(new T.SpriteMaterial({ map: mundo.tx.brilho, blending: T.AdditiveBlending, depthWrite: false, opacity: .5 })); b.scale.setScalar(1.3); g.add(b); pecas[n] = { g, o, b };
}
// lanterna na bancada
const banca = lanterna(mats); banca.g.scale.setScalar(1.9); banca.g.position.set(.18, 1.26, .05); banca.g.rotation.y = Math.PI + .5; mundo.bancada.add(banca.g);
const soltas = {}; ['pavio', 'espelho', 'mica'].forEach((n, i) => { const o = peca(n, mats); o.position.set(-.68 + i * .2, 1.04, .22 - i * .12); o.rotation.x = -.6; mundo.bancada.add(o); soltas[n] = o; });

const j = { fase: 'titulo', hora: 0, dias: 1, tem: {}, posta: {}, x: 0, z: 0, y: 0, yaw: 0, pitch: 0, chama: 1, apagada: false, escuro: 0, reacende: 0, passo: 0, t: 0, eram: 0, viu: 0, prox: 2, susto: 0, travado: false, avisos: {}, lig: 0, tensao: 0, apagoes: 0 };
// noites atravessadas: cada uma dá uma melhoria à sua escolha e a próxima aperta um pouco
const GANHOS = {
  vidro: ['Mica dobrada', 'O vento apaga menos a sua chama.'],
  rodas: ['Rodas de resina', 'A prancha pega mais velocidade.'],
  oleo: ['Cabaça de óleo', 'O carrinho vai mais longe.'],
  tocha: ['Tocha comprida', 'Mais tempo na estrada depois que escurece.'],
};
// voltou: quem você já trouxe da estrada pra casa (1 = chegou e o presente ainda não foi entregue, 2 = entregue)
const CHAVE = 'primeira-noite-progresso', prog = { noite: 1, ganhos: {}, deve: false, voltou: {} }; { const p = busca(CHAVE); if (p && p.noite >= 1 && p.ganhos) Object.assign(prog, p); prog.voltou ||= {}; mundo.vizinho.acender(prog.voltou.veado, true); }
const BASE = { dia: AJUSTE.dia, tocha: AJUSTE.tocha, gasta: AJUSTE.gasta, escuro: AJUSTE.escuro, ponta: RODA.prancha.ponta, remada: RODA.prancha.remada, folego: RODA.carro.folego };
function preparaNoite() {
  const n = prog.noite - 1, g = (k) => prog.ganhos[k] || 0;
  AJUSTE.dia = Math.max(125, BASE.dia - 10 * n); AJUSTE.gasta = BASE.gasta * Math.min(1.7, 1 + .12 * n) * Math.pow(.72, g('vidro')); AJUSTE.escuro = Math.max(7, BASE.escuro - .8 * n);
  AJUSTE.tocha = BASE.tocha + 14 * g('tocha'); RODA.prancha.ponta = BASE.ponta + .9 * g('rodas'); RODA.prancha.remada = BASE.remada * (1 + .08 * g('rodas')); RODA.carro.folego = BASE.folego * (1 + .35 * g('oleo'));
}
const tecla = {}, dedo = { x: 0, y: 0 };
const mostrar = (id, v) => $(id).classList.toggle('on', v);
let fila = [], falaAte = 0;
const falar = (txt, s = 4.2) => fila.push([txt, s]);
const umaVez = (k, txt, s) => { if (!j.avisos[k]) { j.avisos[k] = 1; falar(txt, s); } };
const espera = (s) => new Promise((ok) => teste ? ok() : setTimeout(ok, s * 1000));
// altura do chão contando o piso das casas, e parede com porta
const naCasa = (x, z, c) => { const dx = x - c.x, dz = z - c.z, s = Math.sin(c.t), k = Math.cos(c.t); return [(dx * k - dz * s) / 1.12, (dx * s + dz * k) / .92]; };
const pisoEm = (x, z) => { for (const c of mundo.casas) { const [a, b] = naCasa(x, z, c); if (a * a + b * b < 49) return altura(c.x, c.z) + .22; } return altura(x, z); };
function paredes() {
  for (const c of mundo.casas) {
    let [a, b] = naCasa(j.x, j.z, c); const d = Math.hypot(a, b); if (d > 5.6) continue; const a0 = a, b0 = b;
    if (d > 4.3 && d < 5.4) { if (b > 0 && Math.abs(a) < .62) { /* vão da porta */ } else if (b > 0 && Math.abs(a) < .95 && c.vao) a = Math.sign(a) * .62; else { const q = d < 4.88 ? 4.3 : 5.4; a *= q / d; b *= q / d; } }
    c.vao = b > 0 && Math.abs(a) < .63 && d > 4.2 && d < 5.5;
    for (const [x, z, r] of [[-2.1, -1.9, .4], [2.1, -1.9, .4], [-2.1, 1.7, .4], [2.1, 1.7, .4], [0, .1, .85], [2.75, -.1, .62], [-2.75, -.1, .62], [-.9, -4.05, .75], [.9, -4.05, .75], [0, -4.05, .75]]) { const u = a - x, w = b - z, e = Math.hypot(u, w); if (e < r) { a = x + u / (e || 1) * r; b = z + w / (e || 1) * r; } }
    if (a !== a0 || b !== b0) { const s = Math.sin(c.t), k = Math.cos(c.t), A = a * 1.12, B = b * .92; j.x = c.x + A * k + B * s; j.z = c.z - A * s + B * k; }
  }
}
// carrinho e prancha (a física dos dois mora em veiculos.js)
const vei = criarVeiculos({ cena, mundo, mats, som, tremer: (v) => { j.choque = Math.min(.16, (j.choque || 0) + v); } }), { car, pr } = vei; vei.zerar();
const noDedo = (a, b) => document.body.classList.contains('dedo') ? a : b;
const eixo = () => [lim((tecla.KeyW || 0) - (tecla.KeyS || 0) - dedo.y, -1, 1), lim((tecla.KeyA || 0) - (tecla.KeyD || 0) - dedo.x, -1, 1)];
// o carrinho e a prancha vão pra onde você olha. A e D viram direto, e a vista entra junto na curva. Shift solta a vista.
const difAng = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function mirar(c, ry, v, dt) {
  const solto = tecla.ShiftLeft || tecla.ShiftRight; if (solto) { j.solta = .45; return c; } if (j.solta > 0) { j.solta -= dt; j.yaw += difAng(ry - j.yaw) * Math.min(1, 11 * dt); return c; }
  const r = difAng(j.yaw - ry); if (Math.abs(c) > .08) { j.yaw += difAng(ry + c * .2 - j.yaw) * Math.min(1, 9 * dt); j.curvou = .3; return c; }
  if (j.curvou > 0) { j.curvou -= dt; j.yaw += difAng(ry - j.yaw) * Math.min(1, 9 * dt); return 0; }
  return v > .4 && Math.abs(r) < 1.9 ? lim(r * 2.6, -1, 1) : 0;
}
function entrarCarro() { if (car.oleo <= 0) { som.nao(); falar('Sem óleo. Amanhã tem mais.', 3); return; } if (j.prancha) descerPrancha(); j.carro = true; vei.guardar(true); j.yaw = car.ry; j.pitch = -.04; som.encaixe(); umaVez('carro', noDedo('Dedo pra frente anda. Ele vai pra onde você olha. Usar desce.', 'W anda, S freia. Ele vai pra onde você olha; A e D também viram. E pra descer.'), 5);  umaVez('carro2', noDedo('Pular segura o freio de mão.', 'Shift solta a vista pra olhar em volta. Espaço é o freio de mão.'), 4.5); }
function sairCarro() { j.carro = false; vei.parar(); j.x = car.x - Math.cos(car.ry) * 1.95; j.z = car.z + Math.sin(car.ry) * 1.95; j.y = altura(j.x, j.z); som.encaixe(); }
function dirigir(dt) {
  const [g, c] = eixo(); if (car.oleo <= 0) umaVez('oleo' + j.dias, noDedo('Acabou o óleo. Dá pra ir de prancha.', 'Acabou o óleo. Dá pra ir de prancha: Q.'), 4);
  const gira = vei.dirigir(dt, g, mirar(c, car.ry, car.v, dt), !!(tecla.Space || tecla.mao)); if (Math.abs(c) > .08 || tecla.ShiftLeft || tecla.ShiftRight || car.v < .4) j.yaw += gira; j.x = car.x; j.z = car.z; j.y = altura(j.x, j.z); j.anda = 0;
}
function subirPrancha() {
  if (j.carro || j.travado || !['dia', 'noite', 'volta'].includes(j.fase)) return; if (mundo.casas.some((c) => Math.hypot(j.x - c.x, j.z - c.z) < 7.2)) { som.nao(); umaVez('dentro', 'Aqui dentro não dá. Sobe na prancha lá fora.', 3); return; }
  const s = Math.sin(j.yaw), c = Math.cos(j.yaw); vei.subir(j.x, j.z, j.yaw, j.anda ? (j.vel || 0) * .8 : 0); j.prancha = true; j.anda = 0; j.corre = 0; j.pitch = Math.min(j.pitch, -.16); j.baque = .07; som.encaixe(); mostrar('prancha', true);
  umaVez('prancha', noDedo('Dedo pra frente rema. Pra trás freia.', 'Segura W pra remar. Quando o ponto do meio crescer, toca W de novo: é o ritmo.'), 6); umaVez('prancha2', noDedo('Dedo pros lados joga o corpo. De um lado pro outro dá embalo.', 'A e D jogam o corpo. De um lado pro outro dá embalo.'), 4.5); umaVez('prancha3', noDedo('Segura Pular pra agachar, solta pra pular. Agachado na descida, corre mais.', 'Segura Espaço pra agachar, solta pra pular. Agachado na descida, corre mais.'), 5.5);
}
function descerPrancha() { if (!j.prancha) return; j.prancha = false; j.agachando = false; $('mira').classList.remove('rema'); vei.descer(); j.vel = Math.min(5, pr.v); som.encaixe(); mostrar('prancha', false); }
const trocarPrancha = () => j.prancha ? descerPrancha() : subirPrancha();
function andarPrancha(dt) {
  const [g, c] = eixo(), [gira, queda] = vei.remar(dt, j.t, g, mirar(c, pr.ry, pr.v, dt), j.alto > 0); if (Math.abs(c) > .08 || tecla.ShiftLeft || tecla.ShiftRight || pr.v < .4) j.yaw += gira; j.x = pr.x; j.z = pr.z; j.y += (altura(j.x, j.z) - j.y) * Math.min(1, 20 * dt); j.anda = j.corre = 0;
  $('mira').classList.toggle('rema', pr.janela && !document.body.classList.contains('dedo'));
  if (pr.seguidas === 3) umaVez('ritmo', 'Isso. Pegou o ritmo.', 2.5);
  if (queda) { descerPrancha(); j.vel = 0; j.tombo = 1; som.baque(); umaVez('tombo', noDedo('Caiu. Dedo pra trás arrasta o remo e freia.', 'Caiu. S arrasta o remo e freia.'), 3.5); if (j.fase !== 'dia' && !j.apagada) j.chama = Math.max(.02, j.chama - .35); }
}
const naAldeia = () => Math.hypot(j.x - ALDEIA.x, j.z - ALDEIA.z) < 23;

function ir(x, z, ox, oz) { j.alto = j.sobe = j.baque = 0; j.x = x; j.z = z; j.yaw = Math.atan2(-(ox - x), -(oz - z)); j.pitch = -.03; j.y = pisoEm(x, z); if (j.carro) { j.carro = false; vei.parar(); } descerPrancha(); j.tombo = 0; }
const emCasa = () => { const b = mundo.bancada.position; ir(b.x + (ALDEIA.x - LAR.x) * .16, b.z + (ALDEIA.z - LAR.z) * .16, curva(2), 1); };

function novoJogo() {
  preparaNoite(); j.agachando = false; j.carga = j.baixa = 0;
  Object.assign(j, { fase: 'dia', hora: 0, dias: 1, tem: {}, posta: {}, chama: 1, apagada: false, escuro: 0, eram: 0, viu: 0, prox: 2, avisos: {}, travado: false, apagoes: 0, lig: 0, nem: 0, medo: 0, viz: null, rosto: 0, fLivre: false });
  mundo.vizinho.acender(prog.voltou.veado, true); figuras.zerar(); fila = []; falaAte = 0; for (const n in pecas) pecas[n].g.visible = true; mundo.fogos[1].aceso = true; mundo.fogos[0].aceso = true;
  for (const n in soltas) { soltas[n].visible = false; banca.p[n].visible = false; } banca.g.visible = true; banca.chama.visible = false;
  for (const n in pecas) $('p-' + n).classList.remove('tem');
  j.carro = false; vei.zerar(); emCasa(); if (prog.noite > 1) { falar(`Noite ${prog.noite}. O sol tá indo embora mais cedo.`, 4); falar('Desmontaram a lanterna. As três peças voltaram pro mato.', 4.5); return; } falar('A lanterna tá na bancada, mas faltam três peças.', 4.5); falar('Segue os postes com fita laranja. Volta antes de o sol encostar no mato.', 6); falar(document.body.classList.contains('dedo') ? 'Sua prancha tá nas costas: botão Prancha. O carrinho tá na saída da aldeia.' : 'Sua prancha tá nas costas: Q. O carrinho tá na saída da aldeia.', 5);
}
async function escurecer(meio, s = 1.3) { j.travado = true; mostrar('preto', true); await espera(s); meio(); await espera(.5); mostrar('preto', false); j.travado = false; }
function apagao() {
  if (j.travado) return; j.apagoes++; som.baque();
  escurecer(() => {
    j.escuro = 0; j.chama = 1; j.apagada = false; figuras.limpar(); j.viz = null; fila = []; falaAte = 0;
    if (j.fase === 'dia') { j.hora = 0; j.dias++; emCasa(); vei.zerar(); falar('Amanheceu. Você tá em casa.', 3.2); falar('Você não lembra de ter voltado.', 3.6); falar('Escureceu com você na estrada. Volta quando o acauã cantar.', 4.5); }
    else if (j.fase === 'noite') { emCasa(); porVizinho(); falar('Você tá em casa. A lanterna tá acesa.', 3.2); falar('Você não lembra de ter voltado.', 3.6); falar('Para de correr antes da chama ficar pequena.', 4.5); }
    else { ir(LUGAR.fogueira.x + 1.5, LUGAR.fogueira.z + 3, curva(-120), -120); plantarVolta(); falar('Você acorda do lado da fogueira. Eles continuam lá.', 4.5); }
  }, 2.2);
}

// poeira que o sol acende de dia; vaga-lume de noite
const PO = 150, poPos = new Float32Array(PO * 3), poCor = new Float32Array(PO * 3), poPar = Array.from({ length: PO }, () => [Math.random() * 26, Math.random() * 5, Math.random() * 26, Math.random() * 6.3, .3 + Math.random() * .7]), poGeo = new T.BufferGeometry();
poGeo.setAttribute('position', new T.BufferAttribute(poPos, 3)); poGeo.setAttribute('color', new T.BufferAttribute(poCor, 3));
const poeira = new T.Points(poGeo, new T.PointsMaterial({ map: tx.brilho, size: .07, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); poeira.frustumCulled = false; cena.add(poeira);
function soprar(noite, h) {
  const m = (v, c) => ((v - c + 13) % 26 + 26) % 26 + c - 13, P = cam.position; poeira.material.size = noite > .5 ? .13 : .05;
  poPar.forEach(([a, b, c, f, v], i) => { const x = m(a + j.t * .22 * v + Math.sin(j.t * .5 + f) * .6, P.x), z = m(c + Math.cos(j.t * .37 + f) * .8, P.z), y = altura(x, z) + .25 + (b + Math.sin(j.t * .6 + f * 3) * .4 + 5) % 5 * (noite > .5 ? .45 : 1); poPos.set([x, y, z], i * 3);
    const d = Math.hypot(x - P.x, z - P.z), perto = Math.min(1, d / 2.5) * Math.max(0, 1 - d / 13); if (noite > .5) { const p = i % 4 ? 0 : Math.pow(Math.max(0, Math.sin(j.t * (.9 + v) + f)), 6) * perto * 1.6; poCor.set([p * .75, p, p * .28], i * 3); } else { const k = perto * v * .55 * (1 - noite) * (.4 + .6 * h); poCor.set([k, k * .78, k * .45], i * 3); } });
  poGeo.attributes.position.needsUpdate = poGeo.attributes.color.needsUpdate = true;
}

// coisas que dá pra usar
const outraCasa = () => { som.nao(); falar('Essa casa não é a sua. A sua é a da bancada.', 4); };
const coisas = () => {
  const l = [];
  if (j.carro) return [];
  if (j.fase === 'dia') {
    l.push([mundo.carro.g.position, 2.9, 'entrar no carrinho', entrarCarro]);
    for (const n in pecas) if (!j.tem[n]) l.push([pecas[n].g.position, 2.9, 'pegar ' + NOMES[n], () => pegar(n)]);
    const tudo = Object.keys(j.tem).length === 3;
    l.push([mundo.bancada.position, 2.7, tudo ? 'montar a lanterna' : 'olhar a lanterna', () => tudo ? montar() : (som.nao(), falar('Falta ' + Object.keys(NOMES).filter((n) => !j.tem[n]).map((n) => NOMES[n]).join(', ') + '.', 3))]);
    if (j.hora > .8) for (const r of mundo.redes) l.push([r.p, 2.7, r.minha ? 'dormir na rede até amanhã' : 'deitar na rede', r.minha ? () => escurecer(() => { j.hora = 0; j.dias++; figuras.limpar(); emCasa(); vei.zerar(); falar('Outro dia.', 2.5); }) : outraCasa]);
  }
  if (j.fase === 'noite' || j.fase === 'volta') l.push([mundo.carro.g.position, 2.9, 'entrar no carrinho', () => { som.nao(); falar('Sem óleo. O que tinha foi pra lanterna. A prancha não precisa.', 3.5); }]);
  if (j.fase === 'noite') l.push([mundo.fogos[1].g.position, 4.6, 'acender a fogueira', acenderFogueira]);
  if (j.fase === 'volta') for (const r of mundo.redes) l.push([r.p, 2.7, 'deitar na rede', r.minha ? fim : outraCasa]);
  return l;
};
function alvo() {
  let m = null, md = 1e9; const fx = -Math.sin(j.yaw), fz = -Math.cos(j.yaw);
  for (const c of coisas()) { const dx = c[0].x - j.x, dz = c[0].z - j.z, d = Math.hypot(dx, dz); if (d < c[1] && d < md && (dx * fx + dz * fz) / (d || 1) > .55) { m = c; md = d; } }
  return m;
}
function pegar(n) {
  j.tem[n] = 1; pecas[n].g.visible = false; $('p-' + n).classList.add('tem'); som.pegar(); const q = Object.keys(j.tem).length;
  falar({ mica: 'Mica. Deixa a luz passar e segura o vento.', pavio: 'Corda de algodão. Vira pavio.', espelho: 'Espelho de cobre. Joga a luz pra frente.' }[n], 3.4);
  if (q === 3) falar('É tudo. Agora volta pra bancada.', 3.5);
}
const ORDEM = ['pavio', 'espelho', 'mica'];
let camDe = null;
function montar() {
  descerPrancha();
  j.fase = 'bancada'; fila = []; falaAte = 0; camDe = 0; for (const n in soltas) soltas[n].visible = true; if (document.pointerLockElement) document.exitPointerLock();
  mostrar('montar', true); document.querySelectorAll('#montar button').forEach((b) => b.disabled = false); falar('Encaixa de dentro pra fora.', 60);
}
function encaixar(n) {
  if (j.fase !== 'bancada' || j.posta[n] || j.travado) return; const falta = ORDEM.find((k) => !j.posta[k]); fila = []; falaAte = 0;
  if (n !== falta) { som.nao(); falar(n === 'mica' ? 'Se fechar a janela agora, o resto não entra.' : 'Sem o pavio, o espelho não tem o que refletir.', 5); return; }
  j.posta[n] = 1; voo = { n, k: 0 }; document.querySelector(`#montar [data-p=${n}]`).disabled = true;
}
let voo = null;
async function montou() {
  som.acender(); banca.chama.visible = true; j.lig = 1; falar('Acendeu.', 2.5); j.travado = true; await espera(2.4); mostrar('montar', false);
  escurecer(anoitecer, 1.4); travar();
}
function anoitecer() {
  j.fase = 'noite'; j.hora = 1.18; j.chama = 1; banca.g.visible = false; mundo.fogos[1].aceso = false; figuras.limpar(); j.viz = null; porVizinho(); emCasa(); fila = []; falaAte = 0;
    falar('Escureceu.', 2.5); falar('A fogueira do fim da estrada apagou. Alguém tem que acender.', 5); falar('Correr apaga a chama. Parar faz ela crescer.', 5);
}
// o link de teste (#noite) pula o dia: peças no bolso, lanterna montada. Tira o #noite do endereço pra ninguém repassar o atalho sem querer
function pularProEscuro() { atalho = false; try { history.replaceState(null, '', location.pathname + location.search); } catch {} for (const n of ORDEM) { j.tem[n] = j.posta[n] = 1; pecas[n].g.visible = false; $('p-' + n).classList.add('tem'); } anoitecer(); }
function acenderFogueira() {
  if (j.apagada) { som.nao(); falar('Com a lanterna apagada não dá.', 3); return; }
  som.acender(); mundo.fogos[1].aceso = true; j.fase = 'volta'; fila = []; falaAte = 0; falar('Pegou.', 2.2); falar('Os grilos pararam.', 3.5); falar('Volta pra casa e deita na rede.', 3.8); plantarVolta();
}
function plantarVolta() { // no caminho de volta eles já estão todos lá
  for (const f of [...figuras.vivas]) if (!f.vizinho) figuras.tirar(f); if (j.viz && !figuras.vivas.includes(j.viz)) j.viz = null; porVizinho(); // o vizinho fica onde está: na beira dele, ou atrás de você se já te reconheceu
  const conta = !j.avisos.volta; j.avisos.volta = 1;
  const quantas = Math.min(17, 10 + prog.noite + Math.floor(Math.random() * 3)), vao = 126 / quantas; // cada noite eles tão em outro lugar
  for (let i = 0; i < quantas; i++) { const z = -128 + (i + Math.random() * .6) * vao, lado = Math.random() < .5 ? 1 : -1, x = curva(z) + lado * (5.3 + Math.random() * 1.1); if (j.viz && Math.hypot(x - j.viz.g.position.x, z - j.viz.g.position.z) < 6) continue; figuras.criar(x, altura(x, z), z, curva(z + 30), z + 60, { fixa: true, contada: !conta }); if (conta) j.eram++; }
}
function fim() {
  descerPrancha();
  escurecer(() => {
    j.fase = 'fim'; if (document.pointerLockElement) document.exitPointerLock(); $('hud').hidden = true;
    $('fim-n').textContent = `Você atravessou a noite ${prog.noite}.`;
    $('fim-t').textContent = `Eram ${j.eram}. Você viu ${j.viu}.`;
    $('fim-p').textContent = `${j.dias === 1 ? 'Um dia' : j.dias + ' dias'} pra achar as peças${j.apagoes ? `, ${j.apagoes === 1 ? 'uma volta' : j.apagoes + ' voltas'} pra casa que você não lembra` : ', sem perder a memória nenhuma vez'}. ${j.nem === 1 ? 'Uma nem te notou' : j.nem ? j.nem + ' nem te notaram' : 'Todas te notaram'}.`;
    if (j.viz && j.viz.entra) chegou(j.viz); // deitou antes de ele fechar a porta: vale do mesmo jeito
    $('fim-v').textContent = presente();
    prog.noite++; prog.deve = true; guarda(CHAVE, prog); oferecer(); mostrar('fim', true);
  }, 1.6);
}
function oferecer() {
  const livres = Object.keys(GANHOS).filter((k) => (prog.ganhos[k] || 0) < 3).sort(() => Math.random() - .5).slice(0, 3), d = $('ganhos'); d.replaceChildren();
  $('denovo').hidden = livres.length > 0; $('fim-g').textContent = livres.length ? `Escolhe o que levar pra noite ${prog.noite}.` : `Você já tem tudo. Falta a noite ${prog.noite}.`;
  for (const k of livres) { const b = document.createElement('button'), t = document.createElement('b'), s = document.createElement('span'); t.textContent = GANHOS[k][0] + (prog.ganhos[k] ? ` ${prog.ganhos[k] + 1}` : ''); s.textContent = GANHOS[k][1]; b.append(t, s); b.onclick = () => escolher(k); d.append(b); }
}
function escolher(k) { if (!prog.deve) return; if (k) prog.ganhos[k] = (prog.ganhos[k] || 0) + 1; prog.deve = false; guarda(CHAVE, prog); som.pegar(); comecar(); }

// O vizinho que ficou na estrada: um veado com a fita vermelha da casa apagada. Fica sempre no mesmo canto, até você levar ele pra casa.
// Segurar F (botão Rosto) levanta a lanterna até a sua cara. Perto dele, andando ou parado, ele te reconhece e passa a andar atrás de você.
const VIZ = { z: -88, lado: -1 };
function porVizinho() {
  if (prog.voltou.veado || (j.viz && figuras.vivas.includes(j.viz))) return;
  let z = VIZ.z, x; for (let k = 0; k < 8; k++) { x = curva(z) + VIZ.lado * 5.9; if (!mundo.solidos.some((s) => Math.hypot(s[0] - x, s[1] - z) < s[2] + .7)) break; z -= 2.5; }
  j.viz = figuras.criar(x, altura(x, z), z, curva(z + 30), z + 60, { tipo: 'veado', fita: true, vizinho: true, fixa: true, contada: true, rec: 0, passo: 0 });
}
function chegou(f) { figuras.tirar(f); j.viz = null; prog.voltou.veado = 1; guarda(CHAVE, prog); mundo.vizinho.acender(true); som.acender(); fila = []; falaAte = 0; falar('A casa dele acendeu.', 4.5); }
// quem voltou deixa um presente na bancada: uma das melhorias, sem gastar a sua escolha da noite
function presente() {
  if (prog.voltou.veado !== 1) return ''; prog.voltou.veado = 2;
  const k = ['rodas', 'vidro', 'tocha', 'oleo'].find((q) => (prog.ganhos[q] || 0) < 3); if (!k) return 'Um deles voltou pra casa com você.';
  prog.ganhos[k] = (prog.ganhos[k] || 0) + 1; return `Um deles voltou pra casa com você. De manhã tinha um presente na sua bancada: ${GANHOS[k][0].toLowerCase()}.`;
}
// enquanto não te reconhece, ele é uma figura como as outras (devolve false e segue a regra delas). Depois, anda atrás de você e entra na casa dele
function levar(f, o, dt) {
  const P = f.g.position, C = mundo.vizinho;
  if (!f.segue) {
    if (o.d < 11) { umaVez('fita', 'Esse tem uma fita vermelha no braço. Igual à da casa apagada.', 5); umaVez('rosto', noDedo('Segura o botão Rosto e mostra o seu rosto pra ele.', 'Segura F e mostra o seu rosto pra ele.'), 5.5); }
    const calmo = !j.corre && !j.carro && !(j.prancha && pr.v > 1.5), ok = j.rosto > .8 && o.d < 9 && o.c > .5 && calmo && !j.apagada;
    f.rec = ok ? f.rec + dt : Math.max(0, f.rec - dt * .8); if (f.rec < 1.6) return false;
    f.segue = true; f.rec = 0; f.c.rotation.y = 0; som.limpo(); fila = []; falaAte = 0; falar('Ele te reconheceu.', 3); falar('Vai pra casa andando. Ele vem atrás.', 4.5); return true;
  }
  let vx = 0, vz = 0, deLado = false;
  if (f.entra) {
    const a = f.entra === 1 ? C.fora : C.dentro, ax = a.x - P.x, az = a.z - P.z, ad = Math.hypot(ax, az);
    if (ad < .45) { if (f.entra === 1) f.entra = 2; else { chegou(f); return true; } } else { vx = ax / ad * 2.6; vz = az / ad * 2.6; }
  } else {
    if (o.d > 30 && !f.espera) { f.espera = true; umaVez('atras', 'Ele ficou pra trás. Espera por ele.', 3.5); } else if (f.espera && o.d < 12) f.espera = false;
    if (!f.espera && o.d > 3.4) { const v = Math.min(4.4, 1 + (o.d - 3.4) * 1.6); vx = -o.dx / o.d * v; vz = -o.dz / o.d * v; }
    else if (o.d < 2.3) { const s = Math.sin(j.yaw), c = Math.cos(j.yaw), lado = o.dx * c - o.dz * s >= 0 ? 1 : -1; vx = c * lado * 2.4; vz = -s * lado * 2.4; deLado = true; } // você veio pra cima dele: ele sai de lado e te deixa passar
    if (naAldeia() && Math.hypot(P.x - ALDEIA.x, P.z - ALDEIA.z) < 23) f.entra = 1; // chegou na aldeia com você: larga você e vai pra casa dele
  }
  P.x += vx * dt; P.z += vz * dt; const v = Math.hypot(vx, vz); f.passo += v * dt;
  // não atravessa árvore, poste, banco, fogueira nem a parede das outras casas
  for (const [x, z, q] of mundo.solidos) { const dx = P.x - x, dz = P.z - z, R = q + .3, d2 = dx * dx + dz * dz; if (d2 < R * R) { const d = Math.sqrt(d2) || .01; P.x = x + dx / d * R; P.z = z + dz / d * R; } }
  for (const c of mundo.casas) { if (f.entra && c === C.casa) continue; const dx = P.x - c.x, dz = P.z - c.z, d = Math.hypot(dx, dz) || .01; if (d < 7.5) { P.x = c.x + dx / d * 7.5; P.z = c.z + dz / d * 7.5; } }
  P.y = pisoEm(P.x, P.z) - .04 + Math.abs(Math.sin(f.passo * 2.3)) * .035;
  const rumo = v > .2 && !deLado ? Math.atan2(vx, vz) : Math.atan2(-o.dx, -o.dz); let q = rumo - f.g.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); f.g.rotation.y += lim(q, -4 * dt, 4 * dt); f.c.rotation.y *= Math.exp(-6 * dt);
  return true;
}

// figuras: aparecem longe, na beira. Se você olha e desvia, somem. Se chega perto, entram no mato.
const dirV = V(0, 0, 0);
const olhando = (f) => { const dx = f.g.position.x - j.x, dz = f.g.position.z - j.z, d = Math.hypot(dx, dz); cam.getWorldDirection(dirV); const n = Math.hypot(dirV.x, dirV.z) || 1; return { d, c: (dx * dirV.x + dz * dirV.z) / (d * n || 1), dx, dz }; };
function semear() {
  const frente = -Math.cos(j.yaw) < 0 ? -1 : 1;
  for (let k = 0; k < 12; k++) {
    const z = j.z + (Math.random() < .75 ? frente : -frente) * (30 + Math.random() * 26); if (z > 22 || z < -165) continue;
    const x = curva(z) + (Math.random() < .5 ? -1 : 1) * (5.9 + Math.random() * 1.5), dx = x - j.x, dz = z - j.z, d = Math.hypot(dx, dz), c = (dx * -Math.sin(j.yaw) + dz * -Math.cos(j.yaw)) / d;
    if (d < 27 || (c > .72 && d < 44) || Math.hypot(x - ALDEIA.x, z - ALDEIA.z) < 26 || mundo.solidos.some((s) => Math.hypot(s[0] - x, s[1] - z) < s[2] + .35)) continue;
    figuras.criar(x, altura(x, z), z, j.x, j.z); j.eram++; return;
  }
}
function passouPor(f) { if (f.passou || j.fase === 'dia') return; f.passou = 1; if (f.errou || j.apagada) return; j.nem++; j.chama = Math.min(1, j.chama + .1); som.limpo(); }
function moverFiguras(dt) {
  j.punido = false;
  const quer = j.fase === 'noite' ? Math.min(5, 3 + Math.floor((prog.noite - 1) / 2)) : j.fase === 'dia' && j.hora > .8 ? (j.dias > 1 ? 2 : 1) : 0;
  if (j.fase !== 'volta' && (j.prox -= dt) < 0) { j.prox = j.fase === 'noite' ? 2.2 : 5; if (figuras.vivas.filter((f) => !f.vizinho).length < quer) semear(); }
  let perto = 99;
  for (const f of [...figuras.vivas]) {
    const o = olhando(f), meio = Math.cos(cam.fov * Math.PI / 360 * Math.min(1.5, cam.aspect)); if (!f.segue) perto = Math.min(perto, o.d); // quem te segue não assusta
    const ve = o.c > (o.d < 14 ? .9 : .972) && o.d < (f.fixa ? 34 : 50); if (ve) { f.visto += dt; f.fora = 0; } else if (o.c < meio) f.fora += dt;
    if (f.visto > .7 && !f.contada) { f.contada = true; j.viu++; }
    // não repete o erro de quem você tá vendo: o veado correu, a coruja quis olhar
    if (j.fase !== 'dia') {
      const correndo = j.corre || (j.prancha && pr.v > 4.2); f.encara = o.c > .992 && o.d < 16 ? f.encara + dt : Math.max(0, f.encara - dt * 1.5);
      const erra = f.tipo === 'veado' ? correndo && o.d < 13 : f.tipo === 'coruja' ? f.encara > 1.2 : false; f.erro = lim(f.erro + (erra ? dt * 3 : -dt * 1.2), 0, 1);
      if (erra && f.erro > .5 && !j.apagada && !naAldeia()) {
        if (!f.errou) { f.errou = true; som.arrepio(); if (f.tipo === 'veado') umaVez('veado', 'A chama se encolheu quando você correu perto dele.', 4); else umaVez('coruja', 'A chama se encolheu enquanto você olhava pra ela.', 4); }
        j.chama = Math.max(0, j.chama - AJUSTE[f.tipo] * (AJUSTE.gasta / BASE.gasta) * dt); j.medo = 1; j.punido = true;
      }
      f.c.rotation.x = f.tipo === 'veado' ? -.42 * f.erro : 0; f.c.rotation.z = f.tipo === 'coruja' ? .75 * Math.max(f.erro, Math.min(1, f.encara / 1.2) * .45) : 0; // o veado levanta a cabeça, a coruja vai entortando
      if (o.d < 15) f.perto = 1; else if (f.perto && f.fixa && !f.vizinho && o.d > 17) passouPor(f);
    }
    if (f.vizinho && j.fase !== 'dia' && levar(f, o, dt)) continue;
    const mira = Math.atan2(-o.dx, -o.dz), girar = (obj, alvoY, v) => { let q = alvoY - obj.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); obj.rotation.y += lim(q, -v * dt, v * dt); };
    if (f.fixa) {
      if (o.d < 13) { let q = mira - f.g.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); girar(f.c, lim(q, -1.5, 1.5), 1.1); }
      if (o.c < meio && o.d < 40 && o.dz < 0) f.g.rotation.y = mira; // atrás de você, todos viram
      if (j.apagada && o.d > 1.7) { f.g.position.x -= o.dx / o.d * 1.25 * dt; f.g.position.z -= o.dz / o.d * 1.25 * dt; f.g.rotation.y = mira; f.c.rotation.y = 0; }
    } else {
      f.g.rotation.y = mira;
      if (o.d < 15 && !f.sai) { f.sai = 1; f.lado = Math.sign(f.g.position.x - curva(f.g.position.z)) || 1; som.galho(); }
      if (f.sai) { f.g.position.x += f.lado * 2.6 * dt; f.g.position.y = altura(f.g.position.x, f.g.position.z) - .04; f.sai += dt; if (f.sai > 3.6) { passouPor(f); figuras.tirar(f); } }
      else if (j.apagada && o.d > 5) { f.g.position.x -= o.dx / o.d * dt * 1.6; f.g.position.z -= o.dz / o.d * dt * 1.6; }
      else if ((f.visto > .7 && f.fora > .35) || o.d > 85) figuras.tirar(f);
    }
  }
  return perto;
}

function pular() { if (j.carro) { tecla.mao = 1; return; } if ( j.travado || pausado || !['dia', 'noite', 'volta'].includes(j.fase) || j.alto > 0) return; if (j.prancha) { j.agachando = true; j.carga = 0; return; } j.sobe = AJUSTE.pulo; j.alto = .001; som.pulo(); if (j.fase !== 'dia' && !j.apagada) j.chama = Math.max(.02, j.chama - .08); }
// na prancha: segurar agacha (corre mais na descida e protege a chama), soltar pula
function soltar() { if (!j.agachando) return; j.agachando = false; if (!j.prancha || j.travado || j.alto > 0) return; const [a, b] = RODA.prancha.pulo; j.sobe = a + (b - a) * Math.min(1, j.carga / .45); j.alto = .001; j.ar = 0; som.pulo(); if (j.fase !== 'dia' && !j.apagada) j.chama = Math.max(.02, j.chama - .05); }
function andar(dt) {
  if (j.agachando) j.carga += dt; j.baixa = (j.baixa || 0) + ((j.agachando && j.prancha ? 1 : 0) - (j.baixa || 0)) * Math.min(1, 9 * dt); pr.baixo = j.baixa;
  if (j.carro) { dirigir(dt); j.yaw += ((tecla.ArrowLeft || 0) - (tecla.ArrowRight || 0)) * 1.9 * dt; return; }
  if (j.alto > 0) { j.sobe -= AJUSTE.peso * dt; j.alto += j.sobe * dt; j.ar = (j.ar || 0) + dt; if (j.alto <= 0) { j.alto = 0; j.baque = .09; som.passo(true); if (j.prancha && vei.pousou(j.ar) > 0) { som.limpo(); umaVez('pouso', 'Pouso limpo. Ganhou embalo.', 2.5); } j.ar = 0; } }
  j.baque = (j.baque || 0) * Math.exp(-11 * dt);
  if (j.prancha) { andarPrancha(dt); j.yaw += ((tecla.ArrowLeft || 0) - (tecla.ArrowRight || 0)) * 1.9 * dt; return; }
  if (j.tombo > 0) { j.tombo = Math.max(0, j.tombo - dt * .85); j.anda = 0; return; }
  let mx = (tecla.KeyD || 0) - (tecla.KeyA || 0) + dedo.x, mz = (tecla.KeyS || 0) - (tecla.KeyW || 0) + dedo.y; const m = Math.hypot(mx, mz);
  j.yaw += ((tecla.ArrowLeft || 0) - (tecla.ArrowRight || 0)) * 1.9 * dt; j.pitch = lim(j.pitch + ((tecla.ArrowUp || 0) - (tecla.ArrowDown || 0)) * 1.4 * dt, -1.3, 1.3);
  const corre = m > .1 && (tecla.ShiftLeft || tecla.ShiftRight || tecla.corre) ? 1 : 0; j.corre = corre;
  if (m < .1) { j.anda = 0; j.vel = (j.vel || 0) * Math.exp(-12 * dt); return; }
  if (m > 1) { mx /= m; mz /= m; } j.anda = 1; j.vel = (j.vel || 0) + ((corre ? AJUSTE.correr : AJUSTE.andar) - (j.vel || 0)) * Math.min(1, 9 * dt);
  const s = Math.sin(j.yaw), c = Math.cos(j.yaw), v = j.vel * dt; j.x += (mx * c + mz * s) * v; j.z += (-mx * s + mz * c) * v;
  for (const [x, z, q] of mundo.solidos) { const dx = j.x - x, dz = j.z - z, R = q + .32, d2 = dx * dx + dz * dz; if (d2 < R * R) { const d = Math.sqrt(d2) || .01; j.x = x + dx / d * R; j.z = z + dz / d * R; } }
  paredes();
  const lx = lim(j.x, curva(j.z) - 52, curva(j.z) + 52), lz = lim(j.z, -164, 34); if (lx !== j.x || lz !== j.z) { j.x = lx; j.z = lz; umaVez('beira', 'Daqui pra dentro o mato fecha. Sem luz boa, não dá.', 3.5); }
  const antes = j.passo; j.passo += v * Math.min(1, m); if (!j.alto && Math.floor(antes / 1.9) !== Math.floor(j.passo / 1.9)) som.passo(Math.abs(j.x - curva(j.z)) < 4.8 || naAldeia());
}

let mxr = 0, myr = 0, tocou = null;
function atualizar(dt) {
  j.t += dt; const J = j.fase === 'dia' || j.fase === 'noite' || j.fase === 'volta';
  let perto = 99;
  if (J && !j.travado) {
    andar(dt); perto = moverFiguras(dt);
    if (j.fase === 'dia') {
      j.hora += dt / AJUSTE.dia;
      if (j.hora > .7) umaVez('acaua' + j.dias, 'O acauã tá cantando. Vai escurecer.', 4), tocou !== j.dias && (tocou = j.dias, som.acaua());
      if (j.hora > .86) umaVez('tocha' + j.dias, naAldeia() ? 'Tá escurecendo. Melhor dormir na rede e sair amanhã.' : 'Você acendeu a tocha de resina. Ela dura pouco.', 4);
      const fimTocha = 1 + AJUSTE.tocha / AJUSTE.dia; if (j.hora > fimTocha) { if (naAldeia()) j.hora = Math.min(j.hora, 1.18); else { if (j.carro) sairCarro(); apagao(); } }
    } else {
      const aqui = naAldeia() || (mundo.fogos[1].aceso && Math.hypot(j.x - LUGAR.fogueira.x, j.z - LUGAR.fogueira.z) < 9);
      if (!j.apagada) { if (j.prancha && pr.v > 5.2 && !aqui) umaVez('vento', noDedo('O vento tá comendo a chama. Segura Pular: agachado, você protege ela.', 'O vento tá comendo a chama. Segura Espaço: agachado, você protege ela.'), 4.5); /* enquanto uma figura te pega, a chama não se recupera, nem com você parado */ { const muda = (aqui ? .4 : j.prancha ? (pr.v > 4.2 ? -AJUSTE.gasta * Math.min(1.5, (pr.v - 4.2) / 2.4) * (1 - .65 * j.baixa) : AJUSTE.volta) : j.corre ? -AJUSTE.gasta : j.anda ? AJUSTE.volta : AJUSTE.parado); j.chama = lim(j.chama + (j.punido && muda > 0 && !aqui ? 0 : muda) * dt, 0, 1); } if (j.chama <= 0) { j.apagada = true; j.reacende = 0; som.apagar(); fila = []; falaAte = 0; falar(document.body.classList.contains('dedo') ? 'Apagou. Segura o botão Acender.' : 'Apagou. Segura F pra reacender.', 4); } }
      else {
        j.escuro += dt; if (tecla.KeyF) { j.reacende += dt; if (j.reacende > 1.7) { j.apagada = false; j.chama = .45; j.escuro = 0; som.acender(); } } else j.reacende = 0;
        if (j.escuro > AJUSTE.escuro || perto < 2.1) apagao();
      }
    }
  }
  // segurar F com a lanterna acesa levanta ela até o seu rosto: quem tá na estrada te vê, e a estrada some. Reacender e mostrar o rosto não emendam: tem que soltar o F no meio
  if (!tecla.KeyF) j.fLivre = true; if (j.apagada) j.fLivre = false;
  { const quer = J && !j.travado && j.fase !== 'dia' && !j.apagada && tecla.KeyF && j.fLivre ? 1 : 0; j.rosto = (j.rosto || 0) + (quer - (j.rosto || 0)) * Math.min(1, dt * 7); }
  if (j.fase === 'bancada') {
    camDe = Math.min(1, camDe + dt * 1.1);
    if (voo) { voo.k += dt * 1.6; const o = soltas[voo.n], k = Math.min(1, voo.k), s = k * k * (3 - 2 * k); if (!voo.de) voo.de = o.position.clone(); o.position.lerpVectors(voo.de, banca.g.position, s); o.position.y += Math.sin(s * 3.14) * .28; o.rotation.y = s * 5; if (k === 1) { o.visible = false; o.position.copy(voo.de); banca.p[voo.n].visible = true; som.encaixe(); const u = voo.n; voo = null; if (u === 'mica') montou(); } }
  }
  // câmera
  if (!j.prancha) j.y += (pisoEm(j.x, j.z) - j.y) * Math.min(1, 12 * dt); vei.assentar(dt, mundo.claridade()); const bal = j.anda && !j.alto ? 1 : 0; j.bal = (j.bal || 0) + (bal - (j.bal || 0)) * Math.min(1, 8 * dt);
  const fx = j.passo * Math.PI / 1.9;
  cam.position.set(j.x + Math.cos(fx) * .022 * j.bal, j.y + 1.66 + (j.alto || 0) - (j.baque || 0) + Math.abs(Math.sin(fx)) * .05 * j.bal, j.z); { // câmera de gente: respira parada, balança andando, abre um pouco correndo
    const ri = j.carro ? Math.min(1, Math.abs(car.v) / 11) : j.prancha ? Math.min(1.3, pr.v / 9) : 0, tr = j.carro ? .5 : j.prancha ? .35 : 1, ch = j.choque = (j.choque || 0) * Math.exp(-7 * dt), tb = Math.sin(Math.min(1, j.tombo || 0) * Math.PI) , resp = Math.sin(j.t * 1.5) * .0022 + Math.sin(j.t * .63 + 1) * .0026;
    cam.rotation.set(j.pitch + resp + Math.sin(fx * 2) * .0035 * j.bal + (Math.sin(j.t * 37) + Math.sin(j.t * 23.3)) * .0016 * ri * tr + (j.carro ? car.pit * .75 : 0) + Math.sin(j.t * 51) * ch - tb * .5, j.yaw + Math.sin(j.t * .47) * .0022, Math.cos(fx) * .0045 * j.bal + Math.sin(j.t * 29) * .0012 * ri * tr + (j.carro ? car.rol * .45 : j.prancha ? pr.inc * .13 * Math.min(1, pr.v / 3) : 0) + Math.sin(j.t * 43) * ch + tb * .9); cam.position.y -= tb * 1.05;
    j.abre = (j.abre || 0) + ((j.corre && j.anda ? 5 : 0) + ri * 7 - (j.abre || 0)) * Math.min(1, dt * 4); const fv = (cam.aspect < 1 ? 82 : 68) + j.abre; if (Math.abs(cam.fov - fv) > .05) { cam.fov = fv; cam.updateProjectionMatrix(); }
    j.rapido = ri > .4 ? (ri - .4) * .8 : 0; }
  if (j.carro) { mundo.carro.g.updateMatrixWorld(true); cam.position.copy(mundo.carro.corpo.localToWorld(V(-.28, 1.68, .3))); }
  if (j.prancha) { vei.mostrarPrancha(dt, j.y, j.alto || 0); const s = Math.sin(pr.ry), c = Math.cos(pr.ry), a = -pr.inc * .16, b = .12, rem = pr.fase < .42 ? Math.sin(pr.fase / .42 * Math.PI) : 0; cam.position.set(pr.x + a * c + b * s, j.y + 1.7 + (j.alto || 0) - (j.baque || 0) - rem * .07 - (j.baixa || 0) * .34 - Math.abs(pr.inc) * .05 + pr.tremor * .8, pr.z - a * s + b * c); }
  if (j.fase === 'titulo') { const a = Math.sin(j.t * .07) * .1; const x = curva(18) - 1.5; cam.position.set(x, altura(x, 18) + 1.75, 18); cam.rotation.set(.03, .33 + a, 0); }
  if (j.fase === 'bancada') { const b = mundo.bancada, p = b.localToWorld(V(-.12, 1.75, 1.2)), q = b.localToWorld(V(-.12, 1.13, 0)), k = camDe * camDe * (3 - 2 * camDe); const de = cam.quaternion.clone(), pos = cam.position.clone(); cam.position.copy(p); cam.lookAt(q); const ate = cam.quaternion.clone(); cam.quaternion.copy(de).slerp(ate, k); cam.position.lerpVectors(pos, p, k); }
  // luz
  const h = j.fase === 'titulo' ? .93 : j.hora, noite = mundo.luz(h, cam.position), medo = j.medo = (j.medo || 0) * Math.exp(-3 * dt), tremor = (.9 + .06 * Math.sin(j.t * 17) + .05 * Math.sin(j.t * 9.3)) * (1 - medo * (.34 + .05 * Math.sin(j.t * 11))); mundo.anima(j.t); soprar(noite, Math.min(1, h)); { const k = 1 - .78 * noite; for (const m of brilhosos) m.envMapIntensity = m === mats.pele ? k * .3 : m === mundo.mat.cer || m === mats.cer ? k * .35 : k; }
  const comTocha = j.fase === 'dia' && h > .86 && !(h >= 1.18), comLan = j.fase === 'noite' || j.fase === 'volta';
  mao.tocha.visible = comTocha; mao.suporte.visible = comLan; mao.mira.intensity = comTocha || comLan ? .6 : 0;
  const resto = comTocha ? lim((1 + AJUSTE.tocha / AJUSTE.dia - h) / .06, .12, 1) : 0, f = j.apagada ? 0 : .22 + .78 * j.chama;
  if (comTocha) { mao.ct.scale.setScalar((.45 + .55 * resto) * tremor); mao.bt.material.opacity = .55 * resto; }
  mao.lan.chama.visible = comLan && !j.apagada; mao.lan.chama.scale.setScalar((.4 + .75 * j.chama) * tremor); mats.mica.emissiveIntensity = comLan ? 1.1 * f * tremor : .25;
  // dentro de casa a parede fica perto: a lanterna baixa pra não estourar
  j.dentroK = (j.dentroK || 0) + ((mundo.casas.some((c) => Math.hypot(j.x - c.x, j.z - c.z) < 5.6) ? 1 : 0) - (j.dentroK || 0)) * Math.min(1, dt * 3); const perto0 = 1 - .74 * j.dentroK;
  mao.perto.intensity = (comTocha ? 11 * resto * tremor : comLan ? 5.5 * f * tremor : 0) * perto0; mao.foco.intensity = comLan ? 150 * f * f * tremor * perto0 : 0;
  // mostrando o rosto: a lanterna sobe e vira pra você, a luz da estrada quase some e a borda da tela esquenta
  { const k0 = comLan ? j.rosto || 0 : 0, k = k0 * k0 * (3 - 2 * k0); mao.suporte.position.set(.3 - .08 * k, -.235 + .19 * k, -.66 + .15 * k); mao.suporte.rotation.set(.04 - .08 * k, 1.2 + .55 * k, 0); mao.perto.intensity *= 1 - .6 * k; mao.foco.intensity *= 1 - .94 * k; mao.mira.intensity += 1.5 * k * f; const q = Math.round(k * 20); if (q !== j.rostoQ) { j.rostoQ = q; $('rosto').style.opacity = (q / 20 * .9).toFixed(2); } }
  if (comLan && (Math.floor(j.t * 60) % 2 === 0)) mao.foco.shadow.needsUpdate = true;
  const raiz = mao.raiz; raiz.position.set(Math.cos(fx) * .008 * j.bal - lim(mxr * .0006, -.03, .03), -Math.abs(Math.sin(fx)) * .012 * j.bal + (j.corre && j.anda ? -.03 : 0) + lim(myr * .0005, -.03, .03), 0); mxr *= .8; myr *= .8;
  for (const n in pecas) { const p = pecas[n]; p.o.rotation.y = j.t * .5; p.b.material.opacity = .3 + .2 * Math.sin(j.t * 2.3); }
  // som e tela
  const df = Math.min(Math.hypot(j.x - ALDEIA.x, j.z - ALDEIA.z), mundo.fogos[1].aceso ? Math.hypot(j.x - LUGAR.fogueira.x, j.z - LUGAR.fogueira.z) : 99);
  j.tensao += (lim((comLan ? .15 : 0) + (j.apagada ? .6 : 0) + (perto < 30 ? (30 - perto) / 45 : 0) + (j.fase === 'dia' && h > 1 && !naAldeia() ? .5 : 0), 0, 1) - j.tensao) * Math.min(1, dt * 1.5);
  if (Math.floor(j.t * 4) !== Math.floor((j.t - dt) * 4)) som.clima({ noite: lim((h - .7) * 2.5, 0, 1), fogo: lim(1 - df / 12, 0, 1), tensao: j.tensao, silencio: j.fase === 'volta' });
  if (J || j.fase === 'bancada') {
    const a = J && !j.travado ? alvo() : null, rs = !j.apagada && j.rosto > .5, vz = j.viz; mostrar('acao', !!a || (j.apagada && j.reacende > 0) || rs);
    const txt = j.apagada && j.reacende > 0 ? 'Reacendendo ' + '·'.repeat(1 + Math.floor(j.reacende * 4)) : rs ? (vz && !vz.segue && vz.rec > 0 ? 'Ele tá te olhando ' + '·'.repeat(1 + Math.floor(vz.rec * 3)) : 'Mostrando o rosto') : a ? a[2] : '';
    { const rot = comLan && !j.apagada ? 'Rosto' : 'Acender'; if (rot !== j.rotF) { j.rotF = rot; $('acender').textContent = rot; } } if ($('acao').dataset.t !== txt) { $('acao').dataset.t = txt; $('acao').innerHTML = (a && txt === a[2] ? '<kbd class="so-tecla">E</kbd> ' : '') + txt; }
    if (j.t > falaAte) { const p = fila.shift(); if (p) { $('fala').textContent = p[0]; mostrar('fala', true); falaAte = j.t + p[1]; } else mostrar('fala', false); }
    const k = lim(h, 0, 1.1), u = lim(k, 0, 1), X = 15 + 180 * u, Y = 50 - 68 * 2 * u * (1 - u); $('astro').setAttribute('transform', `translate(${X} ${Y})`); $('arco').style.opacity = lim((1.12 - h) * 9, 0, 1); mostrar('mira', true);
  }
}
const usar = () => { if (j.travado) return; if (j.carro) return sairCarro(); const a = alvo(); if (a && (j.fase === 'dia' || j.fase === 'noite' || j.fase === 'volta')) a[3](); };

// controles
let trava = false, pausado = false, arrasta = null;
const travar = () => { if (document.body.classList.contains('dedo') || teste) return; try { const p = $('c').requestPointerLock?.(); p?.catch?.(() => {}); } catch {} };
document.addEventListener('pointerlockchange', () => { const on = document.pointerLockElement === $('c'); if (!on && trava && !j.travado && ['dia', 'noite', 'volta'].includes(j.fase)) { pausado = true; mostrar('pausa', true); for (const k in tecla) tecla[k] = 0; } trava = on; if (on) { pausado = false; mostrar('pausa', false); } });
const olhar = (dx, dy, s) => { if (j.travado || j.fase === 'bancada') return; j.yaw -= dx * s; j.pitch = lim(j.pitch - dy * s, -1.35, 1.35); mxr += dx; myr += dy; };
addEventListener('mousemove', (e) => { if (trava) olhar(lim(e.movementX, -200, 200), lim(e.movementY, -200, 200), .0021); else if (arrasta === 'mouse') olhar(e.movementX, e.movementY, .004); });
$('c').addEventListener('mousedown', () => { arrasta = 'mouse'; if (!trava && j.fase !== 'titulo' && j.fase !== 'bancada') travar(); }); addEventListener('mouseup', () => arrasta = null);
addEventListener('keydown', (e) => { if (e.repeat) return; tecla[e.code] = 1; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.code === 'KeyE') usar(); if (e.code === 'Space') pular(); if (e.code === 'KeyQ') trocarPrancha(); if (e.code === 'KeyW') { if (pr.fase > .2 && pr.fase < .6) pr.cedo = true; pr.toque = j.t; } if (e.code === 'KeyM') trocarSom(); if (j.fase === 'bancada') { const n = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[e.code]; if (n !== undefined) encaixar(ORDEM[n]); } });
addEventListener('keyup', (e) => { tecla[e.code] = 0; if (e.code === 'Space') { tecla.mao = 0; soltar(); } }); addEventListener('blur', () => { j.agachando = false; for (const k in tecla) tecla[k] = 0; });
document.addEventListener('visibilitychange', () => ultimo = 0);
const toques = {};
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') document.body.classList.add('dedo'); }, true);
$('c').addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') return; toques[e.pointerId] = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, anda: e.clientX < innerWidth * .42 }; });
addEventListener('pointermove', (e) => { const t = toques[e.pointerId]; if (!t) return; if (t.anda) { dedo.x = lim((e.clientX - t.x0) / 55, -1, 1); dedo.y = lim((e.clientY - t.y0) / 55, -1, 1); } else olhar(e.clientX - t.x, e.clientY - t.y, .0055); t.x = e.clientX; t.y = e.clientY; });
let dedoF = null; // o dedo que tá segurando Acender/Rosto: só ele solta o botão (antes, levantar qualquer dedo soltava)
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, (e) => { const t = toques[e.pointerId]; if (t?.anda) dedo.x = dedo.y = 0; delete toques[e.pointerId]; if (e.pointerId === dedoF) { tecla.KeyF = 0; dedoF = null; } tecla.mao = 0; });
$('usar').onpointerdown = usar; $('pular').onpointerdown = pular; for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('pular').addEventListener(ev, soltar); $('prancha').onpointerdown = trocarPrancha; $('acender').onpointerdown = (e) => { tecla.KeyF = 1; dedoF = e.pointerId; }; $('correr').onpointerdown = () => { tecla.corre = tecla.corre ? 0 : 1; mostrar('correr', !!tecla.corre); };
document.querySelectorAll('#montar button').forEach((b) => b.onclick = () => encaixar(b.dataset.p));
const comecar = () => { mostrar('titulo', false); mostrar('fim', false); $('hud').hidden = false; novoJogo(); if (atalho) pularProEscuro(); travar(); $('c').focus(); };
// o jogo começa mudo, pra dar pra conversar enquanto joga
let comSom = false;
const trocarSom = () => { comSom = !comSom; if (comSom) som.ligarSom(); som.volume(comSom); document.querySelectorAll('.som').forEach((b) => { b.textContent = comSom ? 'Som: ligado' : 'Som: desligado'; b.setAttribute('aria-pressed', comSom); }); };
document.querySelectorAll('.som').forEach((b) => b.onclick = trocarSom);
$('comecar').onclick = () => { if (!prog.deve) return comecar(); mostrar('titulo', false); $('fim-n').textContent = ''; $('fim-t').textContent = `Noite ${prog.noite}`; $('fim-p').textContent = $('fim-v').textContent = ''; oferecer(); mostrar('fim', true); };
$('denovo').onclick = () => escolher();
$('zerar').onclick = () => { if (!$('zerar').dataset.certeza) { $('zerar').dataset.certeza = 1; $('zerar').textContent = 'Apagar e voltar pra noite 1?'; return; } Object.assign(prog, { noite: 1, ganhos: {}, deve: false, voltou: {} }); guarda(CHAVE, prog); $('zerar').hidden = true; comecar(); }; $('seguir').onclick = () => { pausado = false; mostrar('pausa', false); travar(); };
if (matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches) document.body.classList.add('dedo');

let ultimo = 0;
function quadro(agora) {
  requestAnimationFrame(quadro); const cru = ultimo ? agora - ultimo : 16; ultimo = agora; if (pausado) return;
  medir(cru);
  atualizar(Math.min(.05, cru / 1000)); imagem.desenhar(cena, cam, mundo.noite(), mundo.sol, j.rapido || 0);
}
atualizar(.016); r.compile(cena, cam); imagem.preparar(cena, cam); { const n = busca('primeira-noite-nivel'); aplicar(typeof n === 'number' ? n - 1 : matchMedia('(pointer:coarse)').matches ? 1 : 0); } $('comecar').disabled = false; $('comecar').textContent = atalho ? 'Testar a noite' : prog.noite > 1 ? `Continuar: noite ${prog.noite}` : 'Começar'; $('zerar').hidden = prog.noite < 2;
if (teste) window.J = { j, tecla, atualizar, ver: () => imagem.desenhar(cena, cam, mundo.noite(), mundo.sol, j.rapido || 0), imagem, som, comecar, pular, soltar, usar, encaixar, ir, figuras, mundo, cena, aplicar, medir, medidor, nivel: () => nivel, prog, escolher, fim, altura, AJUSTE, RODA, noiteJa: pularProEscuro, car, pr, vei, subirPrancha, descerPrancha, entrarCarro, sairCarro, LUGAR, curva, r, fila, cam, alvo, porVizinho, presente, mao, ALDEIA, LAR };
else requestAnimationFrame(quadro);
