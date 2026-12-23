// Todo o som é gerado na hora, sem arquivo.
let ac, mestre, ruido, g = {}, grilo = true;
const no = (tipo, o = {}) => { const n = ac['create' + tipo](); for (const k in o) n[k].value !== undefined ? n[k].value = o[k] : n[k] = o[k]; return n; };
const liga = (...n) => { n.reduce((a, b) => (a.connect(b), b)); return n[n.length - 1]; };

export function ligarSom() {
  if (ac) { ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); mestre = no('Gain', { gain: .8 }); mestre.connect(ac.destination);
  ruido = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
  const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const laco = () => { const s = no('BufferSource', { loop: true }); s.buffer = ruido; s.start(0, Math.random() * 2); return s; };
  g.vento = no('Gain', { gain: .05 }); liga(laco(), no('BiquadFilter', { type: 'lowpass', frequency: 420 }), g.vento, mestre);
  const lfo = no('Oscillator', { frequency: .11 }), lg = no('Gain', { gain: .025 }); liga(lfo, lg); lg.connect(g.vento.gain); lfo.start();
  g.fogo = no('Gain', { gain: 0 }); liga(laco(), no('BiquadFilter', { type: 'bandpass', frequency: 900, Q: .5 }), g.fogo, mestre);
  g.tenso = no('Gain', { gain: 0 });
  for (const f of [49, 51.3, 73.6]) { const o = no('Oscillator', { type: 'sine', frequency: f }); o.connect(g.tenso); o.start(); }
  g.tenso.connect(mestre);
  g.grilo = no('Gain', { gain: 0 }); g.grilo.connect(mestre);
  for (const [f, r] of [[4300, 17], [3900, 13], [4750, 21]]) {
    const o = no('Oscillator', { frequency: f }), a = no('Gain', { gain: .5 }), m = no('Oscillator', { type: 'square', frequency: r }), mg = no('Gain', { gain: .5 });
    liga(m, mg); mg.connect(a.gain); liga(o, a, g.grilo); o.start(); m.start();
  }
}
const vai = (n, v, t = .6) => ac && g[n].gain.setTargetAtTime(v, ac.currentTime, t);
export function clima({ noite, fogo, tensao, silencio }) {
  if (!ac) return;
  vai('grilo', silencio ? 0 : .012 + noite * .022, silencio ? .15 : 1.5); vai('fogo', fogo * .12); vai('tenso', tensao * .16, 1); vai('vento', .04 + noite * .03, 2);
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
export const passo = (terra) => { sopro(terra ? 260 : 900, .11, terra ? .22 : .13, .8); sopro(90, .08, .25, 1, 'lowpass'); };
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
