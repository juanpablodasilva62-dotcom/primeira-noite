// De volta em casa: ferver o remédio, a bronca, o rádio, a conversa e o amanhecer.
// Fases, na ordem: remedio, bebe, quieto, radio, conta, manha. Aqui dentro ninguém perde.
import * as T from '../lib/three.js';
import { altura, LAR, ALDEIA } from './mundo.js';
import { FALAS } from './falas.js';
import * as som from './som.js';

export const DEPOIS = ['remedio', 'bebe', 'quieto', 'radio', 'conta', 'manha'];
// a brasa: segura pra soprar, solta pra baixar. O calor vai de 0 a 1
export const BRASA = {
  sobe: .5, desce: .3,        // quanto o calor sobe por segundo soprando, e desce solto
  de: .42, ate: .8,           // a faixa boa: é aqui que a água esquenta
  ferve: 7,                   // segundos dentro da faixa até ferver
};
const TEMPO = {
  silencio: 5.5,              // a casa quieta, antes do rádio acender
  chama: 25,                  // se você não chega perto do rádio, a voz fala assim mesmo
  aperto: 2.6,                // depois do "nunca responde essa voz", antes de escurecer
  rondando: 7, cinza: 11,     // o amanhecer: o mascarado na vila (só se você deixou rastro), e o chão sem cor
  chega: 2.5, aula: 7,        // depois do chão sem cor: a menina chega na sua porta, e quanto a câmera leva chegando nela
};
const V = (x, y, z) => new T.Vector3(x, y, z), $ = (i) => document.getElementById(i), lim = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;

export function criarDepois({ cena, mundo, tx, j, P, N, cacs, luz, mao, FOLHA, LARC, noChao, naCasa, VOVO, vo, poeVo, tecla, dica, conversar, escolher, noDedo, acabar }) {
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .85, ...o }), me = (g, m, pai, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.receiveShadow = true; pai.add(o); return o; };
  const cobre = mat(0xb8733a, { roughness: .38, metalness: .55 }), madeira = mundo.mat.madeira;

  // ---------- o rádio: caixa de madeira, cobre enrolado e um cristal de quartzo em cima ----------
  const radio = new T.Group(); { const p = noChao(LARC, -.02, -4.02); radio.position.set(p.x, p.y - .22 + 1.385, p.z); radio.rotation.y = LARC.t; cena.add(radio); }
  me(new T.BoxGeometry(.5, .3, .24), madeira, radio, 0, .15); for (const x of [-.235, .235]) me(new T.BoxGeometry(.035, .32, .255), cobre, radio, x, .16);
  { const t = me(new T.CircleGeometry(.105, 28), new T.MeshStandardMaterial({ map: tx.trama || null, color: 0xc9a86a, roughness: 1 }), radio, -.09, .15, .122), a = me(new T.TorusGeometry(.108, .011, 6, 28), cobre, radio, -.09, .15, .122); t.receiveShadow = a.receiveShadow = false; }
  for (const y of [.09, .2]) { const b = me(new T.CylinderGeometry(.03, .034, .03, 14), cobre, radio, .125, y, .13); b.rotation.x = Math.PI / 2; }
  { const pts = []; for (let i = 0; i <= 70; i++) { const u = i / 70, a = u * 6.283 * 4.5; pts.push(V(Math.cos(a) * .058, u * .15, Math.sin(a) * .058)); } me(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 110, .006, 5), cobre, radio, .06, .3); }
  const quartzo = new T.MeshStandardMaterial({ color: 0xd8d0c4, roughness: .2, emissive: 0xffb866, emissiveIntensity: 0 }), cristal = me(new T.CylinderGeometry(.012, .034, .17, 6), quartzo, radio, .06, .385); cristal.rotation.z = .1;
  const brilho = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: 0xffb866, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })); brilho.position.set(.06, .4, .06); brilho.scale.setScalar(.75); radio.add(brilho);
  const ondeRadio = noChao(LARC, -.02, -3.3); ondeRadio.alto = 2;
  const RADIO = { p: radio.position };

  // ---------- o fogareiro de barro, com a panelinha ----------
  const fogo = new T.Group(), LF = noChao(LARC, -1.05, 1.5); fogo.position.copy(LF); fogo.visible = false; cena.add(fogo);
  me(new T.CylinderGeometry(.27, .2, .2, 20, 1, true), Object.assign(mundo.mat.barro.clone(), { side: T.DoubleSide }), fogo, 0, .1); me(new T.TorusGeometry(.27, .028, 8, 26), mundo.mat.barro, fogo, 0, .2).rotation.x = Math.PI / 2;
  const mBrasa = new T.MeshStandardMaterial({ color: 0x241512, roughness: 1, emissive: 0xff5a1c, emissiveIntensity: .4 }), mCarvao = mBrasa.clone(); for (let i = 0; i < 20; i++) { const a = i * 2.4, r = .058 * Math.sqrt(i), b = me(new T.DodecahedronGeometry(.048 + (i % 3) * .012), i % 3 ? mBrasa : mCarvao, fogo, Math.cos(a) * r, .185 + (i % 4) * .014, Math.sin(a) * r); b.rotation.set(i, i * 2, 0); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .5; me(new T.SphereGeometry(.06, 10, 8), mundo.mat.cer, fogo, Math.cos(a) * .2, .25, Math.sin(a) * .2); }
  const panela = new T.Group(); panela.position.y = .32; panela.scale.setScalar(.82); fogo.add(panela); { const pf = [[0, 0], [.1, .005], [.165, .06], [.175, .12], [.15, .165], [.16, .185]].map(([x, y]) => new T.Vector2(x, y)); me(new T.LatheGeometry(pf, 24), Object.assign(mundo.mat.cer.clone(), { side: T.DoubleSide }), panela); }
  const agua = me(new T.CircleGeometry(.155, 24), new T.MeshStandardMaterial({ color: 0x24360f, roughness: .3 }), panela, 0, .13); agua.rotation.x = -Math.PI / 2;
  const chamas = Array.from({ length: 7 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: 0xff7a26, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })); s.a = i / 7 * 6.283; fogo.add(s); return s; });
  const vapor = Array.from({ length: 9 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tx.suave, color: 0xe8e2d4, transparent: true, depthWrite: false, fog: false, opacity: 0 })); s.f = i / 9; fogo.add(s); return s; });

  // ---------- o amanhecer ----------
  const cam = { p: V(0, 0, 0), alvo: V(0, 0, 0), de: V(0, 0, 0), ate: V(0, 0, 0) }; let preto = false;
  const escurece = (v) => { if (preto === v) return; preto = v; $('preto').classList.toggle('on', v); };
  const passa = (fase) => { j.fase = fase; j.cena = 0; j.tf = 0; };
  const olhaPra = (p) => Math.atan2(-(p.x - P.x), -(p.z - P.z));
  // sentado do lado da rede, igual à cena de antes de sair
  function doLado() { const q = noChao(LARC, -.95, .3), r = noChao(LARC, -2.55, -.35); P.x = q.x; P.z = q.z; P.yaw = olhaPra(r); P.pitch = -.3; P.esc = false; P.sentado = 1; P.anda = P.corre = 0; }

  function chegar() { passa('remedio'); preto = false; escurece(true); $('mov').hidden = true; som.chegou(); for (const k of cacs) k.forca = 0; }
  function zera() { fogo.visible = false; j.aceso = 0; j.guardou = j.respondeu = 0; j.calor = j.agua = 0; $('fogo').hidden = true; preto = false; j.pen = 0; mundo.penumbra(0); som.chiado(0); }

  function passo(dt) {
    const f = j.fase; j.tf += dt; const t = j.tf;
    if (f === 'remedio') {
      if (j.cena === 0 && t > .8) {
        j.cena = 1; mao.visible = false; fogo.visible = true; j.calor = .12; j.agua = 0; if (!VOVO.deitada) poeVo(true); VOVO.falha = 9;
        const q = noChao(LARC, -.1, 2.3); P.x = q.x; P.z = q.z; P.yaw = olhaPra(LF) + .1; P.pitch = -.42; P.esc = false; P.sentado = 1; P.anda = P.corre = 0;
      }
      if (j.cena === 1 && t > 1.5) { j.cena = 2; escurece(false); conversar(FALAS.remedio, () => escolher('Quanto da folha vai pra panela?', [['A folha inteira', 'Ela fica bem por mais dias.'], ['Guardar um pedaço', 'Dá pra plantar depois.']], (n) => { j.guardou = n; j.cena = 3; som.folhagem(); $('fogo').hidden = false; j.fala = 0; $('faixa').style.left = `${BRASA.de * 100}%`; $('faixa').style.width = `${(BRASA.ate - BRASA.de) * 100}%`; dica(noDedo('Segura o botão pra soprar a brasa. Solta antes da chama subir.', 'Segura o clique pra soprar a brasa. Solta antes da chama subir.')); })); }
      if (j.cena === 3) {
        const sopra = !!(tecla.KeyE || tecla.clique || tecla.sopra); j.sp = (j.sp || 0) - dt; if (sopra && j.sp <= 0) { j.sp = .42; som.assopra(); }
        j.calor = lim(j.calor + (sopra ? BRASA.sobe : -BRASA.desce) * dt, .05, 1); const boa = j.calor >= BRASA.de && j.calor <= BRASA.ate; if (boa) j.agua = Math.min(1, j.agua + dt / BRASA.ferve);
        if (j.calor > BRASA.ate && !j.alta) { j.alta = 1; som.chama(); dica('A chama subiu. Solta e deixa baixar.', 2.5); } if (j.calor < BRASA.ate - .1) j.alta = 0;
        if (j.agua > .12 && !j.fala) { j.fala = 1; dica('Isso. Segura o calor aí.', 3); }
        if (j.agua >= 1) { j.cena = 4; j.tf = 0; $('fogo').hidden = true; dica('Ferveu.'); }
      }
      if (j.agua > .35) { j.bo = (j.bo || 0) - dt; if (j.bo <= 0) { j.bo = .34 - j.agua * .24; som.borbulha(j.agua); } }
      if (j.cena === 4) { j.calor = mix(j.calor, .35, dt); if (t > 1.7) escurece(true); if (t > 2.4) { dica(''); passa('bebe'); fogo.visible = false; doLado(); } }
      $('calor').style.left = `${(j.calor * 100).toFixed(1)}%`; $('agua').style.width = `${(j.agua * 100).toFixed(1)}%`; $('fogo').classList.toggle('boa', j.calor >= BRASA.de && j.calor <= BRASA.ate);
    }
    if (f === 'bebe') {
      if (j.cena === 0 && t > .8) { j.cena = 1; escurece(false); conversar([FALAS.bebe[0]], () => { j.cena = 2; j.tf = 0; som.gole(); }); }
      if (j.cena === 2 && t > 1.9) { j.cena = 3; VOVO.falha = 0; som.alivio(); conversar([FALAS.bebe[1], ...FALAS.panela], () => { j.cena = 4; j.tf = 0; }); }
      if (j.cena === 4 && t > 1.3) { j.cena = 5; conversar(FALAS.bronca, () => passa('quieto')); }
    }
    if (f === 'quieto' && t > TEMPO.silencio) { passa('radio'); j.aceso = 1; som.chiado(.05); P.sentado = 0; dica('O rádio acendeu sozinho.', 4); }
    if (f === 'radio') {
      const d = Math.hypot(P.x - radio.position.x, P.z - radio.position.z); if (j.aceso) som.chiado((j.cena === 1 ? .035 : .1) / (1 + d * .35));
      if (j.cena === 1 && t - j.ouviu < 1.6) { const k = Math.min(1, dt * 3); P.yaw += Math.atan2(Math.sin(olhaPra(radio.position) - P.yaw), Math.cos(olhaPra(radio.position) - P.yaw)) * k; P.pitch = mix(P.pitch, -.12, k); }
      if (j.cena === 0 && (d < 1.9 || t > TEMPO.chama)) { j.cena = 1; j.ouviu = t; conversar(FALAS.radio, () => { j.cena = 2; escolher('', [['Responder', ''], ['Desligar', '']], (n) => { j.respondeu = n ? 0 : 1; j.cena = 3; if (n) { som.estalo(); apaga(); } conversar(n ? FALAS.desliga : FALAS.responde, () => { if (!n) { som.estalo(); apaga(); } passa('conta'); j.pronto = 0; conversar([FALAS.pergunta[n]], () => { j.pronto = 1; }); }); }); }); }
    }
    if (f === 'conta') {
      const v = vo.o.position, d = Math.hypot(P.x - v.x, P.z - v.z);
      if (j.cena === 0 && d < 2.6 && (j.pronto || t > 6)) { j.cena = 1; j.sentou = t; P.sentado = 1; P.anda = P.corre = 0; conversar([...FALAS.conta, ...(j.brancos > 1 ? FALAS.denovo : []), ...(j.chefeCaiu ? FALAS.porta : []), ...(j.apagou ? FALAS.outros : []), ...FALAS.quieta], () => { j.cena = 2; j.tf = 0; som.aperto(); }); }
      if (j.cena >= 1) { const l = noChao(LARC, -.95, .3), kk = Math.min(1, dt * 2.4); P.x = mix(P.x, l.x, kk); P.z = mix(P.z, l.z, kk); P.pitch = mix(P.pitch, -.24, kk); const r = noChao(LARC, -2.55, -.35), k = Math.min(1, dt * 2.2); P.yaw += Math.atan2(Math.sin(olhaPra(r) - P.yaw), Math.cos(olhaPra(r) - P.yaw)) * k * (j.cena === 2 || t - j.sentou < 2.5 ? 1 : 0); }
      if (j.cena === 2 && t > TEMPO.aperto) { escurece(true); if (t > TEMPO.aperto + 1) passa('manha'); }
    }
    if (f === 'manha') {
      const ronda = j.brancos > 1 || j.apagou > 0;
      if (j.cena === 0) { j.cena = ronda ? 1 : 2; j.tf = 0; P.sentado = 0; if (ronda) rondando(); else chao(); $('hud').hidden = $('mov').hidden = true; escurece(false); return; }
      if (j.cena === 1) { const k = cacs[0], o = k.o.position; /* de lampião apagado ele olha as casas dos outros, devagar, nunca a sua; aceso, para na porta do vizinho e segue pra próxima */ if (k.apagado) { k.vel = 0; k.ang = k.base + Math.sin(t * .45) * .5; } else if (t < 2.2) { k.vel = 0; k.ang = k.base + Math.sin(t * 1.1) * .12; } else { const al = Math.atan2(k.vai.x - o.x, k.vai.z - o.z), v = N.ronda * .7; k.ang += Math.atan2(Math.sin(al - k.ang), Math.cos(al - k.ang)) * Math.min(1, dt * 1.6); o.x += Math.sin(k.ang) * v * dt; o.z += Math.cos(k.ang) * v * dt; k.vel = v; } if (t > TEMPO.rondando - .7) escurece(true); if (t > TEMPO.rondando) { j.cena = 2; j.tf = 0; chao(); escurece(false); } }
      if (j.cena === 2) { if (t > TEMPO.cinza - .7) escurece(true); if (t > TEMPO.cinza) { j.cena = 3; j.tf = 0; j.aula = 1; j.chamou = 0; naPorta(ronda); escurece(false); } return; }
      // a menina veio cumprir o que prometeu. A noite acaba com ela chamando
      if (j.cena === 3) { const k = cacs[0]; if (ronda && !k.apagado) { k.vel = 0; k.ang = k.base + Math.sin(t * 1.1) * .12; } if (!j.chamou && t > TEMPO.chega) { j.chamou = 1; document.body.classList.add('amanhece'); $('hud').hidden = false; conversar(FALAS.aula, () => { j.chamou = 2; j.tf = 0; }); } if (j.chamou === 2 && j.tf > 1.5) { j.cena = 4; $('hud').hidden = true; acabar(); } }
    }
    j.pen = mix(j.pen || 0, f === 'quieto' || f === 'radio' ? .95 : f === 'conta' ? .6 : 0, f === 'manha' ? 1 : 1 - Math.exp(-.7 * dt)); mundo.penumbra(j.pen);
    // luz: uma só, do lugar que importa agora
    const q = j.aceso ? 1 : 0; quartzo.emissiveIntensity = mix(quartzo.emissiveIntensity, q * (1.7 + .5 * Math.sin(j.t * 23) * Math.sin(j.t * 3.3)), Math.min(1, dt * (q ? 9 : 1.6))); brilho.material.opacity = quartzo.emissiveIntensity * .28;
    if (fogo.visible) {
      const c = j.calor, alta = lim((c - BRASA.ate) / .2, 0, 1); mBrasa.emissiveIntensity = .25 + c * c * 1.9 + Math.sin(j.t * 9) * .12 * c; mCarvao.emissiveIntensity = c * c * .5;
      chamas.forEach((s, i) => { const k = (j.t * 1.7 + i * .37) % 1, h = .14 + alta * .5; s.position.set(Math.cos(s.a) * .19, .16 + k * h, Math.sin(s.a) * .19); s.scale.set(.16 + alta * .12, .2 + alta * .3, 1); s.material.opacity = (1 - k) * lim((c - .3) * 1.1, 0, .8); });
      vapor.forEach((s) => { const k = (j.t * .3 + s.f) % 1; s.position.set(Math.sin(k * 5 + s.f * 9) * .06, .46 + k * .75, Math.cos(k * 4 + s.f * 7) * .05); s.scale.setScalar(.1 + k * .42); s.material.opacity = Math.sin(k * Math.PI) * .2 * lim(j.agua * 1.6 - .2, 0, 1); });
      if (j.agua > .5) { panela.position.x = Math.sin(j.t * 37) * .003 * j.agua; } luz.position.set(fogo.position.x, fogo.position.y + .55, fogo.position.z); luz.color.set(0xff8a3c); luz.distance = 6; luz.intensity = .8 + c * 2.6 + alta * 4 * (1 + .3 * Math.sin(j.t * 21));
    } else { luz.position.copy(radio.position); luz.position.y += .5; luz.color.set(0xffb866); luz.distance = 5; luz.intensity = quartzo.emissiveIntensity * 2.2; }
  }
  function apaga() { j.aceso = 0; som.chiado(0); }

  const olha = (de, ate, alvo) => { cam.de.copy(de); cam.ate.copy(ate); cam.alvo.copy(alvo); };
  // o amanhecer de quem deixou rastro: o mascarado não sabe qual é a sua casa. Quem soprou na fuga vê ele indo de porta em porta; quem só apagou lampião vê ele parado, olhando as casas dos outros
  function rondando() {
    const ux = (ALDEIA.x - LAR.x) / 16.5, uz = (ALDEIA.z - LAR.z) / 16.5, k = cacs[0], C = mundo.casas, frente = (c, r) => V(c.x + (ALDEIA.x - c.x) / 16.5 * r, 0, c.z + (ALDEIA.z - c.z) / 16.5 * r), para = (o, p) => Math.atan2(p.x - o.x, p.z - o.z);
    const a = V(LAR.x + ux * 4.2, 0, LAR.z + uz * 4.2); a.y = altura(LAR.x, LAR.z) + 1.7; let b = V(LAR.x + ux * 13, a.y - .5, LAR.z + uz * 13);
    if (j.brancos > 1) { const viz = frente(C[3], 6.6); k.o.position.copy(viz); k.base = k.ang = para(viz, C[3]); k.vai = frente(LAR, 7.5); Object.assign(k, { est: 'ronda', sus: 0, cabeca: 0, apagado: false, pose: null, vel: 0 }); a.x = LAR.x + ux * 7 + uz * 1.6; a.z = LAR.z + uz * 7 - ux * 1.6; a.y -= .15; /* fora da varanda, pra nenhum esteio tapar ele */ b = V(viz.x * .7 + k.vai.x * .3, a.y - .45, viz.z * .7 + k.vai.z * .3); }
    else { const o = k.o.position.set(LAR.x + ux * 12.5 - uz * 1.2, 0, LAR.z + uz * 12.5 + ux * 1.2); k.base = k.ang = para(o, V((C[2].x + C[3].x) / 2, 0, (C[2].z + C[3].z) / 2)); Object.assign(k, { est: 'apagado', apagado: true, pose: 'apagado', vel: 0 }); }
    olha(a, a.clone().addScaledVector(V(ux, 0, uz), .7), b);
  }
  // da sua porta pra fora, de manhã: a menina vem do terreiro. Se tem mascarado na vila, ele tá lá no fundo, numa porta longe
  function naPorta(ronda) { const ux = (ALDEIA.x - LAR.x) / 16.5, uz = (ALDEIA.z - LAR.z) / 16.5, k = cacs[0], C = mundo.casas; if (ronda && !k.apagado) { const p = V(C[2].x + (ALDEIA.x - C[2].x) / 16.5 * 6.6, 0, C[2].z + (ALDEIA.z - C[2].z) / 16.5 * 6.6); k.o.position.copy(p); k.base = k.ang = Math.atan2(C[2].x - p.x, C[2].z - p.z); k.vel = 0; } const a = V(LAR.x + ux * 5.6, altura(LAR.x, LAR.z) + 1.42, LAR.z + uz * 5.6); olha(a, a.clone().addScaledVector(V(ux, 0, uz), .5), V(LAR.x + ux * 9.3, a.y - .5, LAR.z + uz * 9.3)); }
  function chao() { for (const k of cacs) k.vel = k.forca = 0; const y = FOLHA.y, a = V(FOLHA.x - 8.3, y + 2.7, FOLHA.z + 1), b = V(FOLHA.x - 9.2, y + 3.5, FOLHA.z + 1.3); olha(a, b, V(FOLHA.x, y, FOLHA.z - 2)); }
  // no amanhecer a câmera não é sua
  function camera(c) { const T_ = j.cena === 1 ? TEMPO.rondando : j.cena >= 3 ? TEMPO.aula : TEMPO.cinza, u = lim(j.tf / T_, 0, 1); c.position.lerpVectors(cam.de, cam.ate, u); c.lookAt(cam.alvo); }
  const hora = () => ['manha', 'fim'].includes(j.fase) ? j.cena === 1 ? 1 : j.cena >= 3 ? .84 : mix(.98, .84, lim(j.tf / TEMPO.cinza, 0, 1)) : 1.18;
  const mostraCaca = () => j.fase === 'manha' && (j.cena === 1 || j.cena === 3 && (j.brancos > 1 || j.apagou > 0));
  const META = { remedio: 'Ferve o remédio', bebe: 'Fica com a vó', quieto: 'Fica com a vó', radio: 'Chega perto do rádio', conta: 'Conta pra vó' };
  const marca = () => j.fase === 'radio' && j.cena === 0 ? ondeRadio : j.fase === 'conta' && j.cena === 0 ? vo.o.position : null;
  function resumo() { return [j.respondeu ? 'Você respondeu a voz.' : 'Você desligou a voz.', j.guardou ? 'Sobrou um pedaço da folha, pra plantar onde a terra ficou cinza.' : 'A vó tomou a folha inteira. Fica bem por mais dias.', j.brancos > 1 ? 'E tem mascarado na vila, indo de porta em porta.' : j.apagou > 0 ? 'E tem mascarado de lampião apagado, parado, olhando as casas.' : ''].filter(Boolean).join(' '); }
  return { chegar, zera, passo, camera, hora, mostraCaca, META, marca, resumo, RADIO, radio, fogo };
}
