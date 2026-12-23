// Texturas pintadas por código: cada superfície é feita de pinceladas.
// Pra trocar por uma arte de verdade, veja LEIAME.md ("Trocar as texturas").
import * as T from '../lib/three.js';

let semente = 7;
export const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
export const entre = (a, b) => a + (b - a) * rnd();
export const um = (l) => l[Math.floor(rnd() * l.length)];

function tela(w, h = w) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}
function tex(c, rx = 1, ry = 1) {
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(rx, ry); t.anisotropy = 4; return t;
}
// pincelada com cerdas; repete nas bordas pra textura não ter emenda
function pincelada(g, S, H, x, y, ang, len, larg, cor, alfa) {
  const cx = Math.cos(ang), sy = Math.sin(ang), curva = entre(-.18, .18) * len;
  for (const ox of [-S, 0, S]) for (const oy of [-H, 0, H]) {
    const X = x + ox, Y = y + oy;
    if (X < -len || X > S + len || Y < -len || Y > H + len) continue;
    g.strokeStyle = cor; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const d = (i - 1.5) * larg * .28;
      g.globalAlpha = alfa * (.55 + .15 * i); g.lineWidth = larg * .42;
      g.beginPath(); g.moveTo(X - sy * d, Y + cx * d);
      g.quadraticCurveTo(X + cx * len / 2 - sy * (d + curva), Y + sy * len / 2 + cx * (d + curva), X + cx * len - sy * d, Y + sy * len + cx * d);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}
function cobrir(g, S, H, fundo, cores, n, ang, len, larg, alfa = .6) {
  g.fillStyle = fundo; g.fillRect(0, 0, S, H);
  for (let i = 0; i < n; i++)
    pincelada(g, S, H, rnd() * S, rnd() * H, ang + entre(-.35, .35), entre(len * .5, len * 1.3), entre(larg * .5, larg * 1.3), um(cores), alfa);
}

// Arte de verdade (gerada fora e acabada aqui): cada linha troca uma textura provisória pelo arquivo.
// Ex.: terraCheia: './arte/terra-batida-1024.jpg'
export const ARTE = {};

export function criarTexturas() {
  const t = {};
  { const [c, g] = tela(1024);
    cobrir(g, 1024, 1024, '#46522a', ['#4d5a2b', '#36421f', '#5f6532', '#59482a', '#2c3a1f', '#6d6a35', '#6a5638'], 2400, .5, 46, 14);
    for (let i = 0; i < 3800; i++) pincelada(g, 1024, 1024, rnd() * 1024, rnd() * 1024, rnd() * 6.3, entre(8, 20), entre(2, 5), um(['#7f8a3f', '#34441f', '#5d6b30', '#8b7446', '#2b381b', '#94994e']), .6);
    for (let i = 0; i < 260; i++) pincelada(g, 1024, 1024, rnd() * 1024, rnd() * 1024, rnd() * 6.3, 14, 7, um(['#a0672f', '#8d7a35', '#6b3f22']), .7);
    t.mata = tex(c, 30, 30); }
  // terra com borda rasgada (serve pra estrada, trilha e terreiro)
  { const [c, g] = tela(1024);
    cobrir(g, 1024, 1024, '#a06c4a', ['#ad7852', '#94603f', '#ba875d', '#885638', '#c4946a', '#9c6b4b', '#a77a5a'], 900, Math.PI / 2, 84, 17, .5);
    for (let i = 0; i < 2600; i++) pincelada(g, 1024, 1024, rnd() * 1024, rnd() * 1024, Math.PI / 2 + entre(-.5, .5), entre(8, 26), entre(2, 5), um(['#c79a72', '#7d4e33', '#b38058', '#8f5f42', '#d3ab84']), .5);
    g.save(); g.scale(2, 2);
    for (let i = 0; i < 150; i++) { g.fillStyle = um(['#caa582', '#6e4630', '#b9a08a']); g.globalAlpha = .6; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, entre(.8, 3), entre(.7, 2), 0, 0, 7); g.fill(); } g.restore();
    for (const x of [350, 674]) for (let y = 0; y < 1024; y += 9) pincelada(g, 1024, 1024, x + entre(-24, 24), y, Math.PI / 2, 60, 13, '#80553b', .22);
    t.terraCheia = tex(c, 4, 4);
 }
  { const [c, g] = tela(256, 512);
    cobrir(g, 256, 512, '#54402f', ['#6a5140', '#453324', '#7c6450', '#38291e', '#5f5a45', '#8a735a'], 420, Math.PI / 2, 90, 13);
    t.casca = tex(c, 2, 3); }
  { const [c, g] = tela(256, 512);
    cobrir(g, 256, 512, '#6b3d22', ['#7d4a2a', '#5a3019', '#925b34', '#4a2714', '#a0693d'], 300, Math.PI / 2, 130, 11);
    t.madeira = tex(c); }
  // telhado: camadas de palha trançada
  { const [c, g] = tela(512); g.fillStyle = '#4b361f'; g.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 8; r++) {
      const y = r * 64; g.fillStyle = '#2e2013'; g.globalAlpha = .75; g.fillRect(0, y + 50, 512, 14); g.globalAlpha = 1;
      for (let x = 0; x < 512; x += 5) pincelada(g, 512, 512, x, y + entre(-4, 4), Math.PI / 2 + entre(-.16, .16), entre(44, 60), entre(6, 10), um(['#b08a4c', '#94703a', '#c9a565', '#7d5c31', '#a37c42']), .75);
      for (let x = 0; x < 512; x += 32) { pincelada(g, 512, 512, x, y + 10, .6, 20, 6, '#6a4a28', .9); pincelada(g, 512, 512, x + 16, y + 21, -.6, 20, 6, '#6a4a28', .9); }
    }
    t.palha = tex(c, 7, 2); }
  { const [c, g] = tela(512, 256); g.fillStyle = '#7a3a24'; g.fillRect(0, 0, 512, 256);
    for (let r = 0; r < 4; r++) for (let i = -1; i < 9; i++) {
      const x = i * 64 + (r % 2) * 32, y = r * 64;
      g.fillStyle = um(['#a5502f', '#8f4228', '#b86238', '#7f5a3a', '#94472b']); g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + 62, y); g.quadraticCurveTo(x + 60, y + 62, x + 32, y + 70); g.quadraticCurveTo(x + 4, y + 62, x + 2, y); g.fill();
      pincelada(g, 512, 256, x + 16, y + 8, 1.4, 36, 8, '#dd9a62', .35);
    }
    t.telha = tex(c, 6, 1); }
  // parede de terra com faixa de relevo (desenho inventado, não é de um povo real)
  { const [c, g] = tela(1024, 512);
    cobrir(g, 1024, 512, '#c79a68', ['#d3a878', '#b98957', '#dcb688', '#ab7a4b', '#cda271'], 700, .2, 80, 20, .5);
    const faixa = (y, h) => {
      g.fillStyle = '#7b3220'; g.globalAlpha = .92; g.fillRect(0, y, 1024, h); g.globalAlpha = 1;
      for (let x = 0; x < 1024; x += 128) {
        g.fillStyle = '#e6c391'; g.beginPath();
        const u = h / 4; for (const [px, py] of [[0, 4], [0, 3], [16, 3], [16, 2], [32, 2], [32, 1], [64, 1], [64, 2], [48, 2], [48, 3], [32, 3], [32, 4]]) g.lineTo(x + px + 8, y + py * u);
        g.fill(); g.fillStyle = '#2a1a14'; g.beginPath(); g.arc(x + 100, y + h / 2, h * .2, 0, 7); g.fill();
        g.fillStyle = '#d99a2b'; g.beginPath(); g.arc(x + 100, y + h / 2, h * .09, 0, 7); g.fill();
      }
      for (let i = 0; i < 90; i++) pincelada(g, 1024, 512, rnd() * 1024, y + rnd() * h, 0, 46, 5, um(['#9b4a30', '#f0d4a6', '#5a2416']), .16);
    };
    faixa(70, 84); faixa(420, 40);
    t.parede = tex(c, 3, 1); }
  { const [c, g] = tela(256); g.fillStyle = '#5b3c22'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) {
      const h = ((x + y) / 32) % 2; g.fillStyle = um(h ? ['#c79a5c', '#b98a4d'] : ['#8d5f35', '#9a6b3d']);
      g.fillRect(x + (h ? 0 : 5), y + (h ? 5 : 0), h ? 32 : 22, h ? 22 : 32);
      pincelada(g, 256, 256, x + 6, y + 14, h ? 0 : 1.57, 16, 5, '#e3bd83', .35);
    }
    t.trama = tex(c, 3, 2); }
  { const [c, g] = tela(256);
    cobrir(g, 256, 256, '#e89a35', ['#f6c25f', '#d87f22', '#ffd98a', '#c96e1c', '#f0ab45'], 200, .9, 60, 16, .5);
    g.strokeStyle = '#8a4513'; g.globalAlpha = .4; g.lineWidth = 2;
    for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(rnd() * 256, 0); g.lineTo(rnd() * 256, 256); g.stroke(); }
    t.mica = tex(c); }
  // cartões com transparência
  const folhas = (cores, n, comp, larg) => {
    const [c, g] = tela(256);
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.3, r = Math.sqrt(rnd()) * 98, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r;
      g.save(); g.translate(x, y); g.rotate(a + entre(-.8, .8)); g.fillStyle = cores[Math.min(cores.length - 1, Math.floor((i / n) * cores.length))];
      const L = entre(comp * .7, comp * 1.2), W = entre(larg * .7, larg * 1.2);
      g.beginPath(); g.moveTo(-L / 2, 0); g.quadraticCurveTo(0, -W, L / 2, 0); g.quadraticCurveTo(0, W, -L / 2, 0); g.fill();
      g.strokeStyle = 'rgba(235,240,160,.28)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(L / 2, -1); g.stroke(); g.restore();
    }
    return tex(c);
  };
  t.folhaA = folhas(['#2a4a2a', '#345a30', '#447037', '#5d8a40', '#86a54c'], 210, 40, 12);
  t.folhaIpe = folhas(['#a86a12', '#cf8e18', '#eab02a', '#f7cb45', '#ffe27a'], 260, 26, 13);
  t.folhaC = folhas(['#223f2b', '#2f5636', '#3f6f43', '#5b8c50', '#7ea765'], 120, 70, 20);
  t.folhaB = folhas(['#26401f', '#3b5a27', '#567430', '#7c8f3a', '#a3a548'], 170, 36, 12);
  { const [c, g] = tela(256); cobrir(g, 256, 256, '#a8774a', ['#b98858', '#96663c', '#c49664', '#8a5a34', '#b08052'], 170, 0, 120, 7, .4); t.mesa = tex(c); } // madeira lisa de mesa
  { const [c, g] = tela(512); // tábuas do piso das casas
    for (let i = 0; i < 4; i++) { const x = i * 128; g.fillStyle = um(['#8a5a34', '#7d4f2c', '#96653c', '#84552f']); g.fillRect(x, 0, 128, 512);
      for (let k = 0; k < 70; k++) pincelada(g, 512, 512, x + 12 + rnd() * 104, rnd() * 512, Math.PI / 2 + entre(-.04, .04), entre(60, 200), entre(4, 9), um(['#a8744a', '#6c4224', '#b88455', '#5d3a20', '#94623a']), .35); }
    for (let i = 0; i < 4; i++) { g.fillStyle = '#3a2414'; g.fillRect(i * 128 - 2, 0, 4, 512); g.fillStyle = 'rgba(255,220,170,.18)'; g.fillRect(i * 128 + 3, 0, 2, 512); g.fillStyle = '#3a2414'; g.fillRect(i * 128, (i * 197 + 90) % 512, 128, 3); }
    t.tabua = tex(c, 6, 6); }
  { const [c, g] = tela(128); g.globalCompositeOperation = 'lighter'; // labareda macia
    for (const [x, y, rx, ry, a] of [[64, 86, 38, 36, 1], [64, 64, 26, 50, .8], [64, 46, 15, 40, .6]]) { g.save(); g.translate(x, y); g.scale(rx / 40, ry / 40); const r = g.createRadialGradient(0, 0, 0, 0, 0, 40); r.addColorStop(0, `rgba(255,236,170,${a})`); r.addColorStop(.35, `rgba(255,150,45,${a * .7})`); r.addColorStop(1, 'rgba(200,40,0,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.restore(); }
    t.fogo = tex(c); }
  { const [c, g] = tela(512); cobrir(g, 512, 512, '#8e2f1e', ['#9c3823', '#822817', '#a8452b', '#752212', '#94331f'], 420, .06, 120, 16, .45); // laca do carrinho
    g.fillStyle = '#1f1512'; g.fillRect(0, 196, 512, 92); g.fillStyle = '#e0b05a'; g.fillRect(0, 190, 512, 7); g.fillRect(0, 287, 512, 7);
    for (let x = 0; x < 512; x += 64) { g.strokeStyle = '#efcf96'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, 270); g.lineTo(x + 16, 270); g.lineTo(x + 16, 250); g.lineTo(x + 32, 250); g.lineTo(x + 32, 226); g.lineTo(x + 50, 226); g.stroke(); g.fillStyle = '#c8452a'; g.beginPath(); g.arc(x + 50, 258, 7, 0, 7); g.fill(); }
    for (let i = 0; i < 120; i++) pincelada(g, 512, 512, rnd() * 512, rnd() * 512, .05, 110, 3, um(['#e07a50', '#4e150b']), .13);
    t.laca = tex(c); }
  { const [c, g] = tela(256); const co = ['#efe0bd', '#b83a22', '#efe0bd', '#d99a2b', '#23405a', '#efe0bd', '#b83a22', '#2a1a14']; for (let i = 0; i < 16; i++) { g.fillStyle = co[i % 8]; g.fillRect(0, i * 16, 256, 16); } for (let i = 0; i < 900; i++) pincelada(g, 256, 256, rnd() * 256, rnd() * 256, 0, 10, 2, um(['#fff3d6', '#5a2a1a']), .16); t.rede = tex(c); }
  { const [c, g] = tela(512); g.fillStyle = '#6f675b'; g.fillRect(0, 0, 512, 512); // piso de pedra encaixada
    for (let r = 0; r < 5; r++) { const n = 8 + r * 6; for (let i = 0; i < n; i++) { const a0 = i / n * 6.283 + r * .3, a1 = a0 + 6.283 / n * .9, r0 = 40 + r * 44, r1 = r0 + 38; g.fillStyle = r === 2 ? um(['#8c3a24', '#a04a2c', '#74301e']) : um(['#b5a68c', '#a3947c', '#c4b69b', '#938570', '#ad9a7c']); g.beginPath(); g.arc(256, 256, r1, a0, a1); g.arc(256, 256, r0, a1, a0, true); g.fill(); } }
    for (let i = 0; i < 420; i++) pincelada(g, 512, 512, rnd() * 512, rnd() * 512, rnd() * 6, 24, 5, um(['#e6d9bf', '#5c5347', '#9c8e76']), .22);
    t.piso = tex(c); }
  { const [c, g] = tela(128, 512); // folha de palmeira e samambaia
    g.strokeStyle = '#8b8a45'; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 512); g.lineTo(64, 6); g.stroke();
    for (let y = 498; y > 8; y -= 9) for (const s of [-1, 1]) {
      const l = 60 * Math.sin(Math.PI * Math.min(1, (y + 60) / 560)); g.strokeStyle = um(['#2f5429', '#3f6a30', '#588038', '#24452a']); g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(64 + s * l * .5, y - 18, 64 + s * l, y - 8 + entre(-4, 4)); g.stroke();
    }
    t.fronde = tex(c); }
  { const [c, g] = tela(256, 128);
    for (let i = 0; i < 80; i++) { const x = 128 + (rnd() + rnd() - 1) * 100; g.strokeStyle = um(['#42602c', '#6d7f38', '#2f4a25', '#93934a', '#557031']); g.lineWidth = entre(2.5, 5); g.lineCap = 'round'; const k = Math.abs(x - 128) / 100; g.beginPath(); g.moveTo(128 + (x - 128) * .55, 128); g.quadraticCurveTo(x, 80 + k * 20, x + (x - 128) * .22 + entre(-10, 10), entre(6, 50) + k * 60); g.stroke(); }
    t.capim = tex(c); }
  { const [c, g] = tela(128, 256); // chama pintada
    for (const [cor, w, h] of [['rgba(214,66,16,.75)', 46, 230], ['rgba(247,132,28,.9)', 34, 180], ['rgba(255,200,80,1)', 21, 122], ['rgba(255,247,205,1)', 11, 70]]) {
      g.fillStyle = cor; g.beginPath(); g.moveTo(64, 250); g.bezierCurveTo(64 - w * 1.5, 250 - h * .25, 64 - w * .5, 250 - h * .55, 64 + 5, 250 - h); g.bezierCurveTo(64 + w * .5, 250 - h * .6, 64 + w * 1.5, 250 - h * .25, 64, 250); g.fill();
    }
    t.chama = tex(c); }
  { const [c, g] = tela(128); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,214,140,1)'); r.addColorStop(.25, 'rgba(255,160,70,.45)'); r.addColorStop(1, 'rgba(255,120,30,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); t.brilho = tex(c); }
  { const [c, g] = tela(256); cobrir(g, 256, 256, '#8c8577', ['#a19a89', '#746c60', '#b9b19c', '#5f5a50', '#7d8267'], 260, .6, 50, 18); t.pedra = tex(c, 2, 2); }
  { const [c, g] = tela(256); cobrir(g, 256, 256, '#2b2422', ['#3a302c', '#1d1817', '#4a3b34', '#241e1c'], 220, 1.2, 50, 12, .5);
    g.strokeStyle = '#a9773c'; g.lineWidth = 4;
    for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 104); g.lineTo(x + 16, 84); g.lineTo(x + 32, 104); g.stroke(); g.beginPath(); g.moveTo(x, 118); g.lineTo(x + 16, 98); g.lineTo(x + 32, 118); g.stroke(); }
    t.ceramica = tex(c, 2, 1); }
  for (const n of ['folhaA', 'folhaB', 'folhaC', 'folhaIpe', 'fronde', 'capim', 'chama', 'fogo', 'piso']) t[n].wrapS = t[n].wrapT = T.ClampToEdgeWrapping;
  for (const [n, url] of Object.entries(ARTE)) { const im = new Image(); im.onload = () => { const c = t[n].image, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(im, 0, 0, c.width, c.height); t[n].needsUpdate = true; }; im.src = url; }
  return t;
}
