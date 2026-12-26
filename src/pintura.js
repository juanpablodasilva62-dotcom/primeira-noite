// Carrega as texturas da pasta arte/ (veja LEIAME.md). O fogo é desenhado aqui.
import * as T from '../lib/three.js';
import maoTexto from '../arte/mao.js';

let semente = 7;
export const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
export const entre = (a, b) => a + (b - a) * rnd();
export const um = (l) => l[Math.floor(rnd() * l.length)];

// nome no jogo: [arquivo, repete em x, repete em y]
const FOTOS = {
  terraCheia: ['terra.jpg', 1, 1], mata: ['mata.jpg', 62, 62], palha: ['palha.jpg', 7, 2], parede: ['parede.jpg', 3, 1], madeira: ['madeira.jpg', 1, 1], tabua: ['tabua.jpg', 4, 4],
  trama: ['trama.jpg', 2, 2], ceramica: ['ceramica.jpg', 2, 1], pedra: ['pedra.jpg', 1, 1], barro: ['barro.jpg', 2, 1], mica: ['mica.jpg', 1, 1], casca: ['casca_a.jpg', 2, 5], cascaB: ['casca_b.jpg', 1, 4],
  corda: ['corda.jpg', 8, 1], pele: ['pele.jpg', 2, 2], maoCor: ['mao_cor.jpg', 1, 1], rede: ['rede.jpg', 2, 1], piso: ['piso.jpg', 1, 1],
};
const RELEVO = ['terraCheia', 'mata', 'palha', 'parede', 'madeira', 'tabua', 'trama', 'ceramica', 'pedra', 'casca', 'cascaB', 'corda', 'pele', 'piso'];
const RECORTES = { larga: 'folha_larga.png', fronde: 'fronde.png', franja: 'franja.png' };
// desenhados folha por folha em ferramentas/desenhar_ramos.py; cada um tem cor e relevo
const RAMOS = { ramoA: 'ramo_a', ramoB: 'ramo_b', ramoC: 'ramo_c', ramoIpe: 'ramo_ipe', embauba: 'embauba', guaimbe: 'guaimbe', jeriva: 'jeriva', grimpa: 'grimpa', capim: 'capim2' };

const tela = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const pronta = (img) => { const t = new T.CanvasTexture(img); t.colorSpace = T.SRGBColorSpace; return t; };

export async function carregarTexturas(progresso) {
  const t = {}, ld = new T.TextureLoader(), fila = []; let feitas = 0;
  const pega = (nome, arq, rx, ry, cor) => fila.push(ld.loadAsync('./arte/' + arq).then((x) => { if (cor) x.colorSpace = T.SRGBColorSpace; x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(rx, ry); x.anisotropy = 8; t[nome] = x; progresso(++feitas / fila.length); }));
  for (const [n, [a, x, y]] of Object.entries(FOTOS)) { pega(n, a, x, y, true); if (RELEVO.includes(n)) pega(n + 'N', a.replace('.jpg', '_n.jpg'), x, y, false); }
  for (const [n, a] of Object.entries(RECORTES)) pega(n, a, 1, 1, true);
  for (const [n, a] of Object.entries(RAMOS)) { pega(n, a + '.webp', 1, 1, true); pega(n + 'N', a + '_n.webp', 1, 1, false); }
  await Promise.all(fila);
  for (const n of ['larga', 'fronde', 'piso', 'pisoN', ...Object.keys(RAMOS).flatMap((k) => [k, k + 'N'])]) t[n].wrapS = t[n].wrapT = T.ClampToEdgeWrapping;
  t.franja.wrapT = T.ClampToEdgeWrapping;
  { const [c, g] = tela(128, 256);
    for (const [cor, w, h] of [['rgba(214,66,16,.55)', 40, 230], ['rgba(247,132,28,.8)', 29, 185], ['rgba(255,200,80,1)', 18, 130], ['rgba(255,247,205,1)', 10, 76]]) { g.filter = 'blur(3px)'; g.fillStyle = cor; g.beginPath(); g.moveTo(64, 250); g.bezierCurveTo(64 - w * 1.5, 250 - h * .25, 64 - w * .5, 250 - h * .55, 69, 250 - h); g.bezierCurveTo(64 + w * .5, 250 - h * .6, 64 + w * 1.5, 250 - h * .25, 64, 250); g.fill(); }
    t.chama = pronta(c); }
  // luz no ar: some devagar até a borda. Em linha reta, o olho via a borda do círculo e o brilho virava um disco chapado
  const some = (lado, queda, cor) => { const [c, g] = tela(lado), m = lado / 2, r = g.createRadialGradient(m, m, 0, m, m, m); for (let i = 0; i <= 24; i++) { const u = i / 24; r.addColorStop(u, `rgba(${cor(u).map(Math.round)},${((1 - u) ** queda).toFixed(4)})`); } g.fillStyle = r; g.fillRect(0, 0, lado, lado); return pronta(c); }, BRANCA = () => [255, 255, 255];
  t.halo = some(128, 2.3, BRANCA); t.suave = some(64, 1.6, BRANCA);
  { t.brilho = some(128, 2.3, (u) => { const k = Math.min(1, u * 4), q = Math.max(0, (u - .25) / .75); return [255, 214 - 54 * k - 40 * q, 140 - 70 * k - 40 * q]; }); }
  { const [c, g] = tela(128); g.globalCompositeOperation = 'lighter';
    for (const [x, y, rx, ry, a] of [[64, 86, 38, 36, 1], [64, 64, 26, 50, .8], [64, 46, 15, 40, .6]]) { g.save(); g.translate(x, y); g.scale(rx / 40, ry / 40); const r = g.createRadialGradient(0, 0, 0, 0, 0, 40); r.addColorStop(0, `rgba(255,236,170,${a})`); r.addColorStop(.35, `rgba(255,150,45,${a * .7})`); r.addColorStop(1, 'rgba(200,40,0,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.restore(); }
    t.fogo = pronta(c); }
  const gltf = await new T.GLTFLoader().parseAsync(Uint8Array.from(atob(maoTexto), (c) => c.charCodeAt(0)).buffer, ''); t.mao = gltf.scene;
  return t;
}
