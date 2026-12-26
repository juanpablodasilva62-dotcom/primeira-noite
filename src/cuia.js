// A cuia do remédio: você leva nas duas mãos, ela pega, bebe, e devolve vazia. O tanto de remédio dentro é o que sobrou do caminho.
// Tudo aparece: a cuia sai da sua mão, passa pela dela, chega na boca e volta. Quem decide a hora é o depois.js.
import * as T from '../lib/three.js';
import { fazMao } from './mao.js';

export const CUIA = {
  colo: [.03, -.25, -.5], perto: [.03, -.1, -.8], // onde ela fica nas suas mãos, e até onde você estica o braço (metros, vistos da câmera)
  peito: [.42, .9, .22], boca: [0, 1.13, .5], colinho: [.1, .9, .52], // onde ela pega, onde bebe e onde descansa a cuia vazia (metros a partir do pé da vó: x vem pro seu lado, y vai do pé pra cabeça, z sobe da rede)
  chega: .92,                                       // a que distância do peito dela você fica
  da: 1.1, pega: .5, sobe: .9, gole: .85, desce: .9, // segundos: você estica, ela segura e você solta, vai pra boca, cada gole, volta pro peito
  devolve: 1.5, chao: .8,                           // ela te devolve, e você põe no chão
  pouco: [.72, .5, .34, .2],                        // o tanto na cuia: nenhum gole no caminho, um, dois, três
};
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, suave = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
const PERFIL = [[0, 0], [.045, .004], [.075, .02], [.094, .046], [.1, .075]]; // a metade de uma cabaça: funda e redonda

export function criarCuia({ cena, cam, mats, poeiraT, vo, VOVO, P, chao }) {
  const C = CUIA, g = new T.Group(); g.visible = false; cena.add(g);
  { const casca = new T.MeshStandardMaterial({ color: 0x6b3f22, roughness: .55, side: T.DoubleSide }), corda = new T.MeshStandardMaterial({ color: 0xc9853f, metalness: .6, roughness: .35, emissive: 0x3a1c08 }); const b = new T.Mesh(new T.LatheGeometry([...PERFIL, [.094, .078], [.088, .046], [.07, .026], [.04, .012], [0, .01]].map(([x, y]) => new T.Vector2(x, y)), 28), casca); b.castShadow = true; const aro = new T.Mesh(new T.TorusGeometry(.0975, .0035, 6, 32).rotateX(Math.PI / 2), corda); aro.position.y = .077; g.add(b, aro); }
  const agua = new T.Mesh(new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x5b7a2a, roughness: .2, emissive: 0x23380c })); g.add(agua);
  const vapor = Array.from({ length: 5 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: poeiraT, color: 0xd9e2cc, transparent: true, depthWrite: false, fog: false, opacity: 0 })); g.add(s); return s; });
  // as suas duas mãos, abertas em concha por baixo dela
  const maos = [1, -1].map((l) => { const m = new T.Group(), h = fazMao(mats, 1.6, 'palma'); h.scale.x = l; m.add(h); m.visible = false; cam.add(m); m.lado = l; return m; });
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), eixo = new T.Vector3(), cabeca = new T.Vector3(), q = new T.Quaternion(), CIMA = new T.Vector3(0, 1, 0);
  const E = { t: -1, modo: '', goles: 3, de: .72, nivel: .72, bebeu: 0 };
  const dela = (p, v) => vo.o.localToWorld(v.set(...p));
  const dura = () => C.da + C.pega + C.sobe + C.gole * E.goles + C.desce;
  function comeca(bebidos) { E.modo = 'colo'; E.t = 0; E.goles = Math.max(1, 3 - bebidos); E.de = E.nivel = C.pouco[lim(bebidos, 0, 3)]; E.bebeu = 0; g.visible = true; }
  const da = () => { E.modo = 'da'; E.t = 0; }, devolve = () => { E.modo = 'devolve'; E.t = 0; };
  function zera() { E.modo = ''; g.visible = false; VOVO.cuia = VOVO.gole = 0; for (const m of maos) m.visible = false; }
  // devolve true quando o gesto acabou. aoGole toca a cada gole
  function passo(dt, aoGole) {
    if (!E.modo) return false; E.t += dt; const t = E.t; let vai = 0, sobe = 0, desc = 0, vira = 0, solta = 0, acabou = false;
    if (E.modo === 'chao') { VOVO.cuia = VOVO.gole = 0; return true; }
    if (E.modo === 'da') {
      vai = suave(t / C.da); solta = suave((t - C.da - C.pega * .4) / .6); const s = t - C.da - C.pega, n = (s - C.sobe) / C.gole, fim = C.sobe + C.gole * E.goles; sobe = suave(s / C.sobe) * (1 - suave((s - fim) / C.desce)); desc = s > C.sobe ? 1 : 0;
      if (n > 0) { const k = lim(n, 0, E.goles); vira = (.45 + .6 * k / E.goles + .08 * Math.sin(k * Math.PI * 2)) * sobe; E.nivel = E.de * (1 - k / E.goles); if (n < E.goles && Math.floor(n) >= E.bebeu) { E.bebeu++; aoGole?.(); } }
      acabou = t > dura();
    } else if (E.modo === 'dela') { vai = solta = desc = 1; } else if (E.modo === 'devolve') { desc = 1 - suave(t / .7); vai = 1 - suave((t - .7) / (C.devolve - .7)); solta = 1 - suave(t / .6); if (t > C.devolve) { // da sua mão pro chão, do lado do joelho
      const k = suave((t - C.devolve) / C.chao); solta = k; a.set(...C.colo); cam.updateMatrixWorld(); a.applyMatrix4(cam.matrixWorld); chao(b); g.position.lerpVectors(a, b, k); g.quaternion.identity(); poeMaos(0, k); VOVO.cuia = 0; if (k >= 1) { E.modo = 'chao'; for (const m of maos) m.visible = false; } return k >= 1; } }
    // onde ela tá: da sua mão pro peito dela, do peito pra boca
    cam.updateMatrixWorld(); const est = E.modo === 'colo' ? 0 : lim(vai * 1.4, 0, 1); a.set(mix(C.colo[0], C.perto[0], est), mix(C.colo[1], C.perto[1], est) + Math.sin(t * 1.7) * .003, mix(C.colo[2], C.perto[2], est)).applyMatrix4(cam.matrixWorld);
    dela(C.peito, b); b.lerp(dela(C.colinho, c), desc); dela(C.boca, c); b.lerp(c, sobe); g.position.lerpVectors(a, b, suave((vai - .25) / .75)); if (sobe) g.position.y += Math.sin(sobe * Math.PI) * .03;
    dela([0, 1.6, .5], cabeca).sub(b).setY(0).normalize(); eixo.crossVectors(CIMA, cabeca).normalize(); g.quaternion.copy(q.setFromAxisAngle(eixo, vira));
    poeMaos(est, solta); VOVO.cuia = E.modo === 'colo' ? 0 : suave(vai * 1.6 - .2); VOVO.gole = sobe; VOVO.cuiaP = g.position;
    const nv = E.nivel, y = .008 + nv * .07; agua.visible = nv > .03; agua.position.y = y; { let r = .08; for (let i = 1; i < PERFIL.length; i++) if (PERFIL[i][1] >= y) { const [x0, y0] = PERFIL[i - 1], [x1, y1] = PERFIL[i]; r = mix(x0, x1, (y - y0) / (y1 - y0)) - .006; break; } agua.scale.setScalar(Math.max(.01, r)); } agua.quaternion.copy(g.quaternion).invert();
    vapor.forEach((s, i) => { const u = (t * .4 + i / vapor.length) % 1; s.position.set(Math.sin(i * 2.4 + t) * .02, y + .02 + u * .3, Math.cos(i * 1.9 + t) * .02); s.scale.setScalar(.05 + u * .16); s.material.opacity = .2 * Math.sin(u * Math.PI) * lim(nv * 2.5, 0, 1); });
    if (acabou) { E.modo = 'dela'; return true; } return false;
  }
  function poeMaos(est, solta) { for (const m of maos) { const l = m.lado; m.visible = solta < .98; m.position.set(mix(C.colo[0], C.perto[0], est) + l * (.062 + solta * .1), mix(C.colo[1], C.perto[1], est) - .03 - solta * .4, mix(C.colo[2], C.perto[2], est) + .055 + solta * .12); m.rotation.set(-1.12, l * .5, l * -.34); } }
  return { passo, comeca, da, devolve, zera, E, g, maos };
}
