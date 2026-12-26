// O Acendedor: o mascarado que acende de novo os lampiões apagados. Na volta ele te espera no terreiro velho, a clareira da estrada antes da vila.
// Você pisa na roda de pedra, ele acende o breu em volta, e ninguém sai dali: nem ele, nem você. O fogo só morre quando o lampião dele apaga. Se você cai, recomeça na beira, com ele de frente.
// Duas fases: com o vidro do lampião inteiro e, depois, com o vidro quebrado e a chama solta. Os números estão no quadro LUTA.chefe, em luta.js.
import * as T from '../lib/three.js';
import { altura, curva, TERREIRO } from './mundo.js';
import * as som from './som.js';
import { LUTA } from './luta.js';
import { dentro } from './marcas.js';
import { variosLampioes, MATERIAL, LAMPIAO } from './lampiao.js';
import { carregarRoupa } from './cacador.js';
import { FALAS, MASCARADO } from './falas.js';

const V = (x, y, z) => new T.Vector3(x, y, z), lim = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, $ = (i) => document.getElementById(i);

export function criarChefe(c) {
  const { cena, K, tx, mundo, j, P, N, luta, impacto, dica, conversar, av, rumoDe, giro, dist, empurra, vai, atras } = c, C = LUTA.chefe, M = luta.M;
  const ARENA = V(TERREIRO.x, 0, TERREIRO.z), R = TERREIRO.r, POSTO = ARENA.clone(), F = C.fogo;
  // de onde você vem: a estrada do lado da folha. Ele fica virado pra lá, e é ali na beira que você recomeça
  const VEM = V(curva(ARENA.z - 13) - ARENA.x, 0, -13).normalize(), BEIRA = V(ARENA.x + VEM.x * (R - C.beira), 0, ARENA.z + VEM.z * (R - C.beira));
  const causa = () => { const [oque, saida] = MASCARADO.chefe[K.nomeGolpe]; return [`${oque} do Acendedor te pegou.`, saida]; };
  // ---------- a figura: coberto dos pavios com que ele reacende tudo, o mais alto de todos, lampião grande e uma vara de lampiões apagados nas costas ----------
  carregarRoupa('chefe').then((r) => K.veste?.(r));
  Object.assign(K, { chefe: true, tam: C.tam, tipo: { nome: C.nome, raio: C.raio, pesado: true, chama: C.chamas[0], golpe: C.varrida }, av: 0, incl: 0, emp: 0, pausa: 0, pisca: 0, est: 'posto', t: 0, fase2: false, chama: C.chamas[0], apagado: false, sus: 0 });
  K.o.scale.setScalar(C.tam); const lamp = K.halo.parent; lamp.scale.multiplyScalar(1.5); { const v = lamp.children.find((o) => o.isMesh && o.material.isMeshBasicMaterial); if (v) { v.material = v.material.clone(); K.vidro = v; } }
  const vara = new T.Group(); { const m = mundo.mat.madeira, l = [new T.CylinderGeometry(.022, .022, 1.5, 6).rotateZ(Math.PI / 2).translate(0, 1.42, -.2)], cs = []; for (const x of [-.66, -.36, .36, .66]) { l.push(new T.CylinderGeometry(.006, .006, .06, 4).translate(x, 1.39, -.2)); cs.push(new T.Matrix4().makeRotationY(x * 5).scale(V(.5, .5, .5)).setPosition(x, 1.36, -.2)); } vara.add(new T.Mesh(T.mergeGeometries(l), m), variosLampioes(cs, MATERIAL.apagado)); K.b.add(vara); }
  // a chama solta: só aparece quando ele quebra o vidro, no lugar onde o vidro tava
  const chama = new T.Sprite(new T.SpriteMaterial({ map: tx.fogo, color: new T.Color(1.9, .85, .32), blending: T.AdditiveBlending, depthWrite: false, fog: false })); chama.position.y = -LAMPIAO.luz + .03; chama.visible = false; if (K.lamp) lamp.add(chama);
  const brasinhas = [-.66, -.36, .36, .66].map((x) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: 0xffb45e, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .25 })); s.position.set(x, 1.36 - LAMPIAO.luz / 2, -.2); s.scale.setScalar(.3); K.b.add(s); return s; });
  // a roda de breu: uma fita de fogo em pé em cima das pedras. acesa: de 0 a 1, quanto da volta já pegou
  const uF = { t: { value: 0 }, acesa: { value: 0 }, vivo: { value: 0 }, alto: { value: F.alto } }, roda = (() => { const n = 120, m = 4, p = [], q = [], ix = [], de = Math.atan2(VEM.x, VEM.z) + Math.PI; for (let i = 0; i <= n; i++) for (let k = 0; k <= m; k++) { const a = de + i / n * 6.283, x = ARENA.x + Math.sin(a) * (R + .6), z = ARENA.z + Math.cos(a) * (R + .6); p.push(x, altura(x, z) - .05, z); q.push(i / n, k / m); if (i < n && k < m) { const b = i * (m + 1) + k; ix.push(b, b + m + 1, b + 1, b + 1, b + m + 1, b + m + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('q', new T.Float32BufferAttribute(q, 2)); g.setIndex(ix);
    const o = new T.Mesh(g, new T.ShaderMaterial({ uniforms: uF, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      vertexShader: 'attribute vec2 q; uniform float alto, t, vivo; varying vec2 v; void main(){ v = q; vec3 p = position; p.y += q.y * alto * (.35 + .65 * vivo); p.xz += .12 * q.y * vec2(sin(t * 5. + q.x * 60.), cos(t * 4. + q.x * 47.)); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
      fragmentShader: `uniform float t, acesa, vivo; varying vec2 v;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main(){ float lado = 1. - abs(v.x * 2. - 1.); if (lado > acesa * 1.02) discard; float x = v.x * 110.;
          float f = n(vec2(x, v.y * 2.2 - t * 2.6)) * .6 + n(vec2(x * 2.3 + 9., v.y * 4.5 - t * 4.4)) * .4, a = smoothstep(v.y * .72 - .05, v.y * .72 + .3, f) * (1. - v.y * v.y * v.y); a *= vivo;
          vec3 c = mix(vec3(.55, .07, .01), vec3(1., .36, .06), clamp(a * 1.3 - v.y * .9, 0., 1.)); gl_FragColor = vec4(c * a * .8, 1.);
          #include <colorspace_fragment>
        }` })); o.frustumCulled = false; o.visible = false; o.renderOrder = 2; cena.add(o); return o; })();
  luta.alvos.push(K); luta.cercas.push({ x: ARENA.x, z: ARENA.z, r: R + 1.2, on: () => fechada() });
  const ativo = () => j.fase === 'volta' && !K.apagado && K.est !== 'posto', fechada = () => ativo() || j.fase === 'volta' && !K.apagado && !!K.retoma; // fechada: a roda tá acesa, ninguém entra nem sai
  // quem encosta no fogo fica: vale pra você e pra ele. Devolve se encostou
  const segura = (p, folga) => { if (!fechada()) return false; const x = p.x - ARENA.x, z = p.z - ARENA.z, d = Math.hypot(x, z), m = R - folga; if (d <= m) return false; p.x = ARENA.x + x / d * m; p.z = ARENA.z + z / d * m; return true; };
  const solta = () => { if (K.marca) { K.marca.soltar(); K.marca = null; } };
  const muda = (e) => { K.est = e; K.t = 0; K.feito = false; };
  // caiu: você caiu lutando com ele. A roda continua acesa, ele não anda até você pisar pra dentro, e quem já tinha quebrado o vidro continua de vidro quebrado
  function zera(caiu) { const f2 = !!caiu && K.fase2; solta(); Object.assign(K, { retoma: !!caiu, est: 'posto', t: 0, fase2: f2, chama: C.chamas[f2 ? 1 : 0], apagado: false, pose: null, av: 0, emp: 0, preso: 0, pausaT: 1, duplo: 0, ultimo: '', disse: 0 }); K.tipo.chama = K.chama; K.o.position.set(POSTO.x, 0, POSTO.z); K.ang = Math.atan2(VEM.x, VEM.z); if (K.vidro) { K.vidro.material.color.set(0xfff1c4); K.vidro.visible = !f2; } K.lamp?.acende(true); barra(false); }
  let barraOn = null, bAnt = -1;
  function barra(on) { if (on !== barraOn) { barraOn = on; $('chefe').hidden = !on; $('chefe').firstElementChild.textContent = C.nome; } if (!on) return; const v = Math.round((K.fase2 ? K.chama / C.chamas[1] : K.chama / C.chamas[0]) * 100); if (v !== bAnt) { bAnt = v; $('chefe').lastElementChild.firstElementChild.style.width = `${Math.max(0, v)}%`; $('chefe').lastElementChild.firstElementChild.style.background = K.fase2 ? '#ff5a34' : ''; } }
  function acordar() { muda('acorda'); K.retoma = false; som.viu(); j.sei.chefe = 1; if (!j.falou) { j.falou = 1; conversar(FALAS.duelo, null, null, true, true); } } // ele diz o que quer uma vez só; se você cair e voltar, vai direto
  // fase 2: ele quebra o vidro do lampião. Chama solta, mais rápido, golpes novos
  function virar() { solta(); muda('vira'); K.fase2 = true; K.chama = K.tipo.chama = C.chamas[1]; K.pose = 'quebrar'; }
  function apagar() { solta(); muda('apagado'); K.apagado = true; K.chama = 0; K.pose = 'apagado'; M.limpar(); if (K.vidro) K.vidro.material.color.set(0x2a1c12); K.lamp?.acende(false); j.chefeCaiu = 1; som.apagou(); som.venceu(); barra(false); impacto.bate('fim', 0, .5); impacto.devagar('lentoFim'); j.sei.escuro = 1; K.disse = 1; conversar(FALAS.caiu, null, null, true, true); } // o motivo da Vigília, na boca de quem caça
  const FALA_DELE = 2.6;
  K.levar = (dano, volta, forte) => {
    if (K.apagado || K.est === 'vira' || j.fase !== 'volta') return 'nada'; const surpresa = K.est === 'posto', aberto = ['recupera', 'tonto', 'preso'].includes(K.est); if (surpresa) acordar();
    K.chama -= dano * (surpresa ? LUTA.bate.surpresa : aberto ? LUTA.bate.aberto : 1) * (1 + C.fraqueja * Math.min(C.ate, j.quedas || 0)); K.pisca = forte ? 1.7 : 1; if (K.chama <= 0) { if (K.fase2) { apagar(); return 'apagou'; } virar(); } return 'acertou';
  };
  K.cegar = () => { solta(); muda('tonto'); K.tontoAte = LUTA.mica.tontoChefe; K.pose = 'tonto'; };
  // o sopro segura ele pouco: a raiz arrebenta
  function soprado() { if (!ativo() || K.est === 'vira' || dist(K.o.position, P) > N.alcance) return false; solta(); muda('preso'); K.preso = C.preso; K.nasce = 0; K.pose = null; return true; }

  function comecar(nome) {
    const G = C[nome]; K.golpeAgora = G; K.nomeGolpe = nome; K.ultimo = nome; muda('avisa'); K.pose = 'aviso'; K.vem = nome === 'breu' ? 'lancar' : nome; K.preparo = G.preparo * (K.fase2 ? C.pressa : 1); K.marca = M.marca(G.marca === 'bola' ? 'faixa' : G.marca, G.marca === 'bola' ? 0xffb03a : 0xff6a2a); som.aviso(K.preparo, lim(Math.sin(rumoDe(K.o.position)), -.9, .9)); K.tiros = 0;
    if (nome === 'anel') luta.ensina('anel', av('anel'), 5); if (nome === 'breu') luta.ensina('bola', av('bola'), 4);
  }
  function escolher(d) {
    const r = Math.random(), f2 = K.fase2; let n;
    if (f2 && K.ultimo !== 'anel' && r < .26) n = 'anel'; else if (f2 && d > 6 && K.ultimo !== 'breu' && r < .6) n = 'breu';
    else if (d < 4.6) n = K.ultimo === 'varrida' || r > .55 ? 'batida' : 'varrida'; else if (d < 11) n = 'bote'; else return false;
    K.duplo = 0; comecar(n); return true;
  }
  function poeMarca(u) {
    const G = K.golpeAgora, o = K.o.position, fx = Math.sin(K.ang), fz = Math.cos(K.ang), m = K.marca; if (!m) return; m.u.prog.value = Math.min(1, u);
    if (G.marca === 'faixa') { const q = (G.salto + C.raio) / 2; m.por(o.x + fx * q, o.z + fz * q, K.ang, G.meia, q); }
    else if (G.marca === 'circulo') m.por(o.x, o.z, K.ang, G.raio, G.raio);
    else if (G.marca === 'leque') { m.meia = m.u.meia.value = G.meia; m.por(o.x, o.z, K.ang, G.raio, G.raio); }
    else if (G.marca === 'onda') m.anel(o.x, o.z, G.de, G.larg);
    else { const q = G.alcance / 2; m.por(o.x + fx * (q + .8), o.z + fz * (q + .8), K.ang, G.raio, q); m.u.alfa.value = .55; }
  }
  const acabou = () => { solta(); muda('recupera'); K.pose = 'levantar'; };

  // devolve a distância dele até você (99 se ele não tá em cena)
  function passo(dt) {
    const f = j.fase, emCena = (f === 'volta' || f === 'pego') && dist(P, POSTO) < 45; K.o.visible = emCena;
    { const on = emCena && (fechada() || f === 'pego' && j.quem === K); uF.t.value += dt; if (on) { uF.vivo.value = 1; uF.acesa.value = Math.min(1, uF.acesa.value + dt / F.corre); } else { uF.vivo.value = emCena ? Math.max(0, uF.vivo.value - dt / F.some) : 0; if (!uF.vivo.value) uF.acesa.value = 0; } roda.visible = uF.vivo.value > .01 && uF.acesa.value > 0; } if (!emCena) { barra(false); return 99; }
    const o = K.o.position, d = dist(o, P), al = atras(K), vira = (v) => { K.ang += giro(K.ang, al) * Math.min(1, dt * v); }; K.vel = 0; K.abaixa = 0; K.t += dt; barra(ativo() || K.est === 'vira');
    for (const s of brasinhas) { s.visible = K.fase2 && !K.apagado; s.material.opacity = .7 + .2 * Math.sin(j.t * 11 + s.position.x * 9); } // só acendem com o vidro quebrado
    if (chama.visible = K.fase2 && !K.apagado && !!K.vidro && !K.vidro.visible) chama.scale.set(.2 + .03 * Math.sin(j.t * 23), .34 + .06 * Math.sin(j.t * 17 + 1), 1);
    if (f !== 'volta') return d;
    if (K.apagado) { K.abaixa = 1; vira(1); if (K.disse === 1 && K.t > FALA_DELE) { K.disse = 2; dica(av('escuro'), 7); } return d; }
    const G = K.golpeAgora, fx = Math.sin(K.ang), fz = Math.cos(K.ang), vel = C.vel[K.fase2 ? 1 : 0];
    if (K.est === 'posto') { if (dist(P, ARENA) < R - (K.retoma ? C.retoma : C.acorda)) acordar(); return d; }
    if (ativo() && P.esc) luta.ensina('semMoita', av('semMoita'), 4);
    if (K.est === 'acorda') { vira(5); K.pose = 'acordar'; if (K.t > 1.4) { muda('anda'); K.pausaT = .5; } return d; }
    if (K.est === 'vira') { K.pose = 'quebrar'; K.av = Math.min(1, K.t / .9); if (!K.feito && K.t > .9) { K.feito = true; som.vidro(); M.faisca(26, o.x + fx * .5, o.y + 1.2 * C.tam, o.z + fz * .5, 5); j.susto = Math.max(j.susto || 0, .5); if (K.vidro) K.vidro.visible = false; dica(av('quebrouVidro'), 4.5); } if (K.t > 2.1) { muda('anda'); K.pausaT = .4; } return d; }
    if (K.est === 'preso') { K.preso -= dt; if (K.preso <= 0) { muda('anda'); K.pausaT = .3; } return d; }
    if (K.est === 'tonto') { if (K.t > K.tontoAte) { muda('anda'); K.pausaT = .3; } return d; }
    if (K.est === 'recupera') { K.abaixa = 1; K.pose = 'levantar'; if (K.t > G.recupera) { muda('anda'); const p = C.pausa[K.fase2 ? 1 : 0]; K.pausaT = mix(p[0], p[1], Math.random()); } return d; }
    if (K.est === 'anda') { K.pausaT -= dt; if (d > 2.15 + C.raio) vai(K, P, vel, dt); else vira(6); if (K.pausaT <= 0 && Math.abs(giro(K.ang, al)) < .5) escolher(d); return d; }
    if (K.est === 'avisa') {
      const u = K.t / K.preparo; if (u < G.mira) vira(5); poeMarca(u); if (K.t > .15) c.ladoDe(o, 0, .9, true);
      if (K.t >= K.preparo) { muda('golpe'); K.pose = { varrida: 'varrida', batida: 'batida', bote: 'bote', anel: 'anel', breu: 'lancar' }[K.nomeGolpe]; som.soltaGolpe(G.marca); if (G.marca === 'onda') som.anel(); if (G.marca === 'faixa' && !dentro(K.marca, P.x, P.z)) luta.quase(K.marca); K.r = G.de; K.ts = G.intervalo || 0; }
      return d;
    }
    if (K.est === 'golpe') {
      const pega = () => luta.ferir(G.dano, K, causa());
      if (G.marca === 'faixa') { const v = G.salto / G.dura, q = { x: o.x + fx * v * dt, z: o.z + fz * v * dt, ang: K.ang }; empurra(q, .5, 7.4); o.x = q.x; o.z = q.z; K.vel = v;
        if (!K.feito && dist(o, P) < C.raio + .7 && dentro(K.marca, P.x, P.z)) { K.feito = true; if (pega() === 'acertou') K.t = G.dura; }
        if (K.t >= G.dura) { som.tombo(); if (K.fase2 && !K.duplo) { K.duplo = 1; solta(); muda('avisa'); K.pose = 'aviso'; K.preparo = C.bote.segundo; K.marca = M.marca('faixa'); som.aviso(K.preparo, 0); } else acabou(); } }
      else if (G.marca === 'circulo' || G.marca === 'leque') { if (!K.feito && K.t >= G.dura) { K.feito = true; som.tombo(); j.susto = Math.max(j.susto || 0, .45); for (let i = 0; i < 5; i++) { const a = K.ang + (G.marca === 'leque' ? (i / 4 * 2 - 1) * G.meia : i * 1.257), r = G.raio * .8; M.faisca(4, o.x + Math.sin(a) * r, altura(o.x + Math.sin(a) * r, o.z + Math.cos(a) * r) + .2, o.z + Math.cos(a) * r, 3); } if (dentro(K.marca, P.x, P.z)) pega(); else luta.quase(K.marca); } if (K.t >= G.dura + .12) acabou(); }
      else if (G.marca === 'onda') { K.r += G.velocidade * dt; K.marca.anel(o.x, o.z, K.r, G.larg); K.marca.u.prog.value = 1; if (!K.feito && dentro(K.marca, P.x, P.z) && (P.alto || 0) < G.pulo) { K.feito = true; pega(); } if (K.r >= G.ate) acabou(); }
      else { // breu: três bolas, cada uma mirada de novo. A faixa mostra por onde a próxima vai
        K.ts += dt; if (K.ts < G.intervalo * .65) vira(6); poeMarca(K.ts / G.intervalo);
        if (K.ts >= G.intervalo) { K.ts = 0; K.tiros++; const b = M.bola(o.x + fx * .9, 1.5, o.z + fz * .9, fx * G.bola, fz * G.bola, K, G.dano, G.raio, causa()); b.voltaV = G.volta; som.soltaGolpe('bola'); if (K.tiros >= G.vezes) acabou(); } }
      return d;
    }
    return d;
  }
  // o passo dele, e depois o fogo segura os dois
  const anda = (dt) => { const d = passo(dt); segura(K.o.position, F.para + .5); if (segura(P, F.para)) luta.ensina('roda', av('roda'), 4); return d; };
  K.voltaDano = C.breu.danoVolta;
  zera();
  return { K, POSTO, ARENA, BEIRA, passo: anda, zera, soprado, ativo, fechada, livre: () => K.apagado && (K.disse !== 1 && K.t > FALA_DELE + 1.6 || j.fase !== 'volta'), /* a casa só abre depois da fala dele e de dar pra ler o aviso */ descansou: () => { if (!K.apagado) zera(); } };
}
