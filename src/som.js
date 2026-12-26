// Todo o som é gerado na hora, sem arquivo.
let ac, mestre, ruido, g = {}, mudo = true, proximo = 0, mot, rolo;
const no = (tipo, o = {}) => { const n = ac['create' + tipo](); for (const k in o) n[k].value !== undefined ? n[k].value = o[k] : n[k] = o[k]; return n; };
const liga = (...n) => { n.reduce((a, b) => (a.connect(b), b)); return n[n.length - 1]; };

export function ligarSom() {
  if (ac) { ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); mestre = no('Gain', { gain: mudo ? 0 : .7 }); mestre.connect(ac.destination);
  ruido = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
  const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const laco = () => { const s = no('BufferSource', { loop: true }); s.buffer = ruido; s.start(0, Math.random() * 2); return s; };
  g.vento = no('Gain', { gain: .05 }); liga(laco(), no('BiquadFilter', { type: 'lowpass', frequency: 420 }), g.vento, mestre);
  const lfo = no('Oscillator', { frequency: .11 }), lg = no('Gain', { gain: .025 }); liga(lfo, lg); lg.connect(g.vento.gain); lfo.start();
  g.fogo = no('Gain', { gain: 0 }); liga(laco(), no('BiquadFilter', { type: 'bandpass', frequency: 900, Q: .5 }), g.fogo, mestre);
  g.tenso = no('Gain', { gain: 0 });
  for (const f of [49, 51.3, 73.6]) { const o = no('Oscillator', { type: 'sine', frequency: f }); o.connect(g.tenso); o.start(); }
  g.tenso.connect(mestre);
  g.motor = no('Gain', { gain: 0 }); mot = no('Oscillator', { type: 'triangle', frequency: 46 }); liga(mot, no('BiquadFilter', { type: 'lowpass', frequency: 240 }), g.motor, mestre); mot.start();
  g.rola = no('Gain', { gain: 0 }); rolo = no('BiquadFilter', { type: 'bandpass', frequency: 300, Q: .7 }); liga(laco(), rolo, g.rola, mestre);
}
export function volume(on) { mudo = !on; if (ac) mestre.gain.setTargetAtTime(on ? .7 : 0, ac.currentTime, .08); }
const vai = (n, v, t = .6) => ac && g[n].gain.setTargetAtTime(v, ac.currentTime, t);
export function clima({ noite, fogo, tensao, silencio }) {
  if (!ac) return;
  if (!silencio && ac.currentTime > proximo) { proximo = ac.currentTime + 2.5 + Math.random() * (7 - 3 * noite); if (noite > .4) (Math.random() < .55 ? grilo : sapo)(); else passarinho(); }
  vai('fogo', fogo * .12); vai('tenso', tensao * .16, 1); vai('vento', .04 + noite * .03, 2);
}
function sopro(freq, dur, vol, q = 1, tipo = 'bandpass') {
  if (!ac) return; const s = no('BufferSource'), e = no('Gain', { gain: 0 }); s.buffer = ruido; const t = ac.currentTime;
  e.gain.setValueAtTime(vol, t); e.gain.exponentialRampToValueAtTime(.0001, t + dur);
  liga(s, no('BiquadFilter', { type: tipo, frequency: freq, Q: q }), e, mestre); s.start(t, Math.random() * 2, dur + .05);
}
function nota(f0, f1, dur, vol, quando = 0, tipo = 'triangle') {
  if (!ac) return; const t = ac.currentTime + quando, o = no('Oscillator', { type: tipo }), e = no('Gain', { gain: 0 });
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(vol, t + .03); e.gain.exponentialRampToValueAtTime(.0001, t + dur);
  liga(o, e, mestre); o.start(t); o.stop(t + dur + .05);
}
const lado = () => (Math.random() * 2 - 1) * .8;
// bichos soltos, um de cada vez, longe e baixinho (nada contínuo)
function pio(f0, f1, dur, vol, quando, pan, corte = 3000) {
  const t = ac.currentTime + quando, o = no('Oscillator'), e = no('Gain', { gain: 0 }), p = ac.createStereoPanner ? no('StereoPanner', { pan }) : no('Gain');
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vol, t + dur * .35); e.gain.linearRampToValueAtTime(0, t + dur);
  liga(o, no('BiquadFilter', { type: 'lowpass', frequency: corte }), e, p, mestre); o.start(t); o.stop(t + dur + .05);
}
function grilo() { const p = lado(), f = 2050 + Math.random() * 350; for (let i = 0; i < 3; i++) pio(f, f * .98, .07, .011, i * .11, p, 2400); }
function sapo() { const p = lado(), f = 150 + Math.random() * 90; for (let i = 0; i < 2; i++) pio(f, f * 1.35, .16, .05, i * .34, p, 900); }
function passarinho() { const p = lado(), f = 1500 + Math.random() * 700; for (let i = 0; i < 3; i++) pio(f * (1 + i * .12), f * (1.25 + i * .06), .13, .02, i * .19, p); }
export const passo = (terra) => { sopro(terra ? 260 : 900, .11, terra ? .22 : .13, .8); sopro(90, .08, .25, 1, 'lowpass'); };
export function motor(v) { if (!ac) return; vai('motor', v ? .1 + v * .1 : 0, .15); mot.frequency.setTargetAtTime(40 + v * 46, ac.currentTime, .15); }
export function rola(v) { if (!ac) return; vai('rola', v * .3, .08); rolo.frequency.setTargetAtTime(160 + v * 420, ac.currentTime, .1); }
export const remada = (certo) => { sopro(320, .2, .22, .8); sopro(120, .08, .3, 1, 'lowpass'); if (certo) nota(390, 585, .14, .07, .02, 'sine'); };
export const arrepio = () => { sopro(700, .5, .16, 1.2); nota(150, 96, .5, .1, 0, 'sine'); };
export const limpo = () => { sopro(300, .12, .3, .8); nota(440, 660, .16, .08, .02, 'sine'); };
export const pancada = (v) => { const k = Math.min(1, v / 7); nota(120, 48, .22, .3 * k, 0, 'sine'); sopro(500, .14, .4 * k, .8); };
export const pulo = () => { sopro(420, .16, .16, .7); };
export const pegar = () => { nota(520, 780, .16, .12); nota(780, 1170, .24, .1, .11); };
export const encaixe = () => { sopro(2400, .05, .35, 3); nota(210, 160, .14, .25); nota(1250, 1240, .5, .05, .04, 'sine'); };
export const nao = () => { nota(190, 150, .16, .16); };
export const acender = () => { sopro(1500, .5, .3, .6); nota(180, 320, .4, .08); };
export const apagar = () => { sopro(500, .7, .35, .6); };
export const galho = () => { sopro(1800, .05, .3, 2); sopro(700, .09, .25, 2); };
export const baque = () => { nota(70, 34, 1.6, .5, 0, 'sine'); sopro(200, 1.2, .2, .5, 'lowpass'); };
// o acauã canta quando o dia está acabando
export function acaua() { for (let i = 0; i < 5; i++) { const t = i * .92, v = .05 + i * .012; nota(820, 1180, .16, v, t, 'sine'); nota(1230, 1420, .2, v, t + .19, 'sine'); nota(1280, 760, .36, v, t + .42, 'sine'); } }

// ---------- sons da fuga ----------
// sopro com lado: pan vai de -1 (esquerda) a 1 (direita)
function soproEm(f0, f1, dur, vol, pan = 0, atraso = 0, q = 1) {
  if (!ac || vol < .003) return; const t = ac.currentTime + atraso, s = no('BufferSource', { loop: true }), f = no('BiquadFilter', { type: 'bandpass', Q: q }), e = no('Gain', { gain: 0 }), p = ac.createStereoPanner ? no('StereoPanner', { pan }) : no('Gain'); s.buffer = ruido;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(vol, t + dur * .15); e.gain.exponentialRampToValueAtTime(.0001, t + dur);
  liga(s, f, e, p, mestre); s.start(t, Math.random() * 2); s.stop(t + dur + .05);
}
export const passoDele = (d, pan, corre) => { const v = (corre ? .75 : .5) / (1 + d * .28); soproEm(340, 90, .16, v, pan); soproEm(1500, 700, .09, v * .35, pan, .03, 2); if (d < 14) nota(74, 40, .12, v * .6, 0, 'sine'); };
export const fareja = (d, pan) => { const v = .75 / (1 + d * .3); [0, .27, .56].forEach((t, i) => soproEm(900, 1550 + i * 120, .22, v, pan, t, 2)); soproEm(520, 260, .7, v * .6, pan, .95); };
export const coracao = (v) => { nota(66, 42, .13, .1 + v * .4, 0, 'sine'); nota(58, 38, .12, .06 + v * .26, .2, 'sine'); };
export const branco = () => { soproEm(700, 3200, 1, .6); nota(92, 36, .7, .6, 0, 'sine'); nota(1240, 880, 1.2, .05, 0, 'sine'); };
export const folhagem = () => { soproEm(2400, 900, .5, .3); soproEm(1700, 600, .35, .22, 0, .12); };
// a Vigília inteira avisa de uma vez: um berrante grave, comprido, com outro respondendo
export const berrante = () => { nota(98, 92, 2.3, .34, 0, 'triangle'); nota(147, 139, 2.1, .13, .06, 'triangle'); nota(49, 46, 2.5, .5, 0, 'sine'); nota(110, 104, 1.8, .16, 1.15, 'triangle'); };
export const viu = () => { nota(110, 250, .4, .28, 0, 'sawtooth'); };
export const pegou = () => { nota(72, 30, 1, .7, 0, 'sawtooth'); soproEm(300, 2000, .6, .5); };
export const alarme = () => { nota(62, 40, 1.1, .7, 0, 'sine'); nota(93, 88, 1.6, .16, .1); };
export const chegou = () => { nota(196, 294, .9, .16, 0, 'sine'); nota(147, 196, 1.4, .14, .1, 'sine'); };
export const acorda = () => ac?.resume(), dorme = () => ac?.suspend();
// puxa o ar: chiado que sobe, com a runa batendo junto. Solta: sopro de boca, com a terra rachando embaixo
export const puxa = (dur) => { soproEm(500, 2100, dur * 1.15, .42, 0, 0, 1.4); soproEm(900, 3400, dur, .16, 0, dur * .1, 3); [0, .3, .55, .74, .88].forEach((t) => nota(84, 50, .1, .22 + t * .3, t * dur, 'sine')); };
export const solta = () => { soproEm(2300, 420, 1.3, .7, 0, 0, .9); soproEm(260, 70, .9, .8); };
export const raiz = (d) => { const v = .6 / (1 + d * .12); [0, .06, .13, .19, .27].forEach((t) => soproEm(1300 + Math.random() * 900, 500, .07, v, 0, t, 3)); nota(130, 60, .3, v * .5, .05); };
// ---------- casa e vila ----------
export const martelo = (d) => { const v = .3 / (1 + d * .16); nota(1850, 1790, .22, v * .35, 0, 'sine'); nota(2760, 2700, .12, v * .2, 0, 'sine'); soproEm(2600, 1200, .05, v, 0, 0, 2); };
// respiração da avó: puxa chiando e solta
export const folego = (v) => { soproEm(620, 980, .75, .07 * v, 0, 0, 3); soproEm(820, 360, .95, .06 * v, 0, .85, 2); };
export const engasgo = () => { [0, .22, .4].forEach((t) => soproEm(700, 1250, .14, .16, 0, t, 3)); soproEm(500, 220, .5, .08, 0, .6, 2); };
// ---------- vozes ----------
export const decodifica = (dados) => ac ? new Promise((ok, erro) => { const p = ac.decodeAudioData(dados, ok, erro); p?.catch?.(() => {}); }) : Promise.reject();
export function tocaVoz(buffer, { radio, volume = 1 }) {
  if (!ac) return null; const s = no('BufferSource'), v = no('Gain', { gain: volume }), p = ac.createStereoPanner ? no('StereoPanner', { pan: 0 }) : no('Gain'); s.buffer = buffer;
  // pelo rádio, a voz sai fina e um pouco rasgada
  if (radio) { const w = no('WaveShaper'), c = new Float32Array(257); for (let i = 0; i < 257; i++) c[i] = Math.tanh((i / 128 - 1) * 2.6); w.curve = c; liga(s, no('BiquadFilter', { type: 'highpass', frequency: 420, Q: .8 }), w, no('BiquadFilter', { type: 'lowpass', frequency: 2700, Q: .8 }), no('Gain', { gain: .5 }), v, p, mestre); } else liga(s, v, p, mestre);
  s.start(); return { para() { try { v.gain.setTargetAtTime(0, ac.currentTime, .03); s.stop(ac.currentTime + .15); } catch {} }, lugar(k, l) { v.gain.setTargetAtTime(volume * k, ac.currentTime, .08); if (p.pan) p.pan.setTargetAtTime(l, ac.currentTime, .08); } };
}
// ---------- de volta em casa ----------
let chia = null;
export function chiado(v) { if (!ac) return; if (!chia) { chia = no('Gain', { gain: 0 }); const s = no('BufferSource', { loop: true }), lf = no('Oscillator', { frequency: 3.1 }), lg = no('Gain', { gain: 350 }), f = no('BiquadFilter', { type: 'bandpass', frequency: 1900, Q: 1.1 }); s.buffer = ruido; liga(lf, lg); lg.connect(f.frequency); lf.start(); liga(s, f, chia, mestre); s.start(); } chia.gain.setTargetAtTime(v, ac.currentTime, .12); }
// a tosse da avó: dois arrancos secos e o ar voltando
export const tosse = () => { soproEm(950, 380, .13, .24, 0, 0, 2); soproEm(820, 330, .15, .2, 0, .21, 2); soproEm(560, 300, .32, .07, 0, .45, 1.6); };
export const assopra = () => { soproEm(520, 760, .5, .26, 0, 0, .8); soproEm(1900, 1300, .45, .08); };
export const chama = () => { soproEm(300, 1500, .5, .4); };
export const borbulha = (v) => { nota(170 + Math.random() * 130, 330 + Math.random() * 160, .07, .05 * v, 0, 'sine'); };
export const gole = () => { [0, .55, 1.15].forEach((t) => { nota(210, 120, .12, .13, t, 'sine'); soproEm(700, 300, .1, .06, 0, t); }); };
export const alivio = () => { soproEm(520, 900, 1.1, .1, 0, 0, 2.4); soproEm(900, 260, 1.9, .13, 0, 1.15, 1.6); };
export const estalo = () => { soproEm(2600, 900, .04, .4, 0, 0, 2); nota(320, 200, .05, .16); };
export const aperto = () => { nota(98, 96, 2.4, .16, 0, 'sine'); nota(65, 64, 2.8, .2, .1, 'sine'); };
// ---------- a luta ----------
export const golpe = (n) => { sopro(n === 2 ? 520 : 760, n === 2 ? .2 : .14, .2, .7); };
// madeira no cobre: o lampião canta
export const acerto = (n, apagou) => { sopro(1400, .06, .3, 2); nota(n === 2 ? 620 : 830, n === 2 ? 600 : 810, .32, .12, 0, 'sine'); nota(1660, 1640, .22, .05, 0, 'sine'); nota(170, 110, .1, .2); if (apagou) nota(320, 90, .5, .1, .05, 'sine'); };
export const guarda = () => { sopro(300, .12, .4, 1); nota(140, 100, .12, .2); };
export const aviso = (dur, pan = 0) => { if (!ac) return; pio(240, 620, dur, .09, 0, pan, 1800); pio(243, 628, dur, .05, 0, pan, 1800); };
export const soltaGolpe = (tipo) => { sopro(tipo === 'faixa' ? 600 : 300, .22, .3, .7); if (tipo === 'bola') nota(500, 240, .25, .1); };
export const dano = () => { nota(130, 45, .28, .4, 0, 'sine'); sopro(380, .16, .4, .8); };
export const desvio = () => { sopro(950, .2, .18, .6); };
export const apagou = () => { sopro(2600, .5, .14, .8, 'highpass'); nota(392, 196, .7, .1, 0, 'sine'); };
export const descanso = () => { nota(294, 294, .5, .06, 0, 'sine'); nota(440, 440, .7, .05, .25, 'sine'); };
export const rebate = () => { sopro(1800, .05, .35, 3); nota(990, 1320, .16, .12, 0, 'sine'); };
export const toc = (d, pan = 0) => { if (!ac) return; const v = Math.min(1, 6 / (d + 3)); pio(900, 500, .05, .2 * v, 0, pan, 2600); pio(700, 420, .05, .12 * v, .09, pan, 2600); };
// um mascarado responde ao outro: duas batidas no cobre do lampião
export const responde = (d, pan = 0) => { if (!ac) return; const v = Math.min(1, 9 / (d + 6)); for (const [t, f] of [[0, 640], [.24, 520]]) { pio(f, f * .985, .5, .13 * v, t, pan, 3200); pio(f * 2.76, f * 2.7, .22, .05 * v, t, pan, 5200); pio(180, 90, .07, .14 * v, t, pan, 900); } };
export const mica = (certo) => { nota(1760, 2640, .12, .07, 0, 'sine'); if (certo) { nota(1320, 1980, .3, .08, .06, 'sine'); sopro(3000, .25, .12, 2); } };
export const troca = () => { sopro(1600, .04, .12, 3); };
export const vidro = () => { sopro(4200, .35, .3, 1.5, 'highpass'); for (let i = 0; i < 5; i++) nota(1800 + i * 370, 1500 + i * 300, .12, .05, i * .03, 'sine'); nota(90, 50, .6, .3, 0, 'sine'); };
export const anel = () => { sopro(180, .7, .35, .6, 'lowpass'); nota(70, 110, .6, .2, 0, 'sine'); };
export const venceu = () => { nota(196, 196, 1.2, .1, 0, 'sine'); nota(294, 294, 1.2, .08, .3, 'sine'); nota(392, 392, 1.6, .07, .6, 'sine'); };
export const tombo = () => { nota(95, 42, .26, .4, 0, 'sine'); sopro(320, .16, .35, .8); };
// ---------- peso da luta, lume e lembrança ----------
// segurando o golpe forte: o cobre esquenta e sobe; pronto, dá um estalo claro
export const carrega = (dur) => { if (!ac) return; pio(150, 330, dur, .07, 0, 0, 1400); pio(152, 334, dur, .05, 0, 0, 1400); };
export const pronto = () => { nota(1320, 1330, .28, .07, 0, 'sine'); nota(1980, 1990, .2, .035, .02, 'sine'); };
export const forte = () => { sopro(330, .28, .34, .6); sopro(900, .16, .16, .8); };
export const quebra = () => { sopro(700, .3, .5, .7); for (let i = 0; i < 4; i++) sopro(1500 + i * 500, .07, .22, 3); nota(120, 46, .4, .42, 0, 'sine'); nota(620, 590, .5, .08, .02, 'sine'); };
export const raspou = () => { soproEm(2600, 500, .38, .34, 0, 0, 1.4); nota(880, 1320, .22, .07, .04, 'sine'); };
// cada lume é uma nota da mesma escala, subindo conforme junta
export const lume = (n = 1) => { const f = 523 * 2 ** ([0, 2, 4, 7, 9][(n - 1) % 5] / 12 + Math.min(1, Math.floor((n - 1) / 5))); nota(f, f * 1.004, .3, .07, 0, 'sine'); nota(f * 2, f * 2.004, .18, .025, .02, 'sine'); };
export const nivel = () => { [0, 4, 7, 12].forEach((s, i) => { const f = 294 * 2 ** (s / 12); nota(f, f, .9 - i * .1, .08, i * .13, 'sine'); nota(f * 2, f * 2, .5, .02, i * .13, 'sine'); }); soproEm(500, 1600, 1.1, .1, 0, .05, 1.4); };
