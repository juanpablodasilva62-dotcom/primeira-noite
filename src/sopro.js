// O sopro visto da mão: a palma aberta sobe na frente do rosto, a força da terra sobe do chão feito poeira clara e se junta nela, o chão em volta do pé
// perde a cor enquanto isso, e o ar leva a luz embora. Tirar e gastar acontecem na frente de quem joga, no mesmo gesto da luz da menina.
import * as T from '../lib/three.js';
import { altura } from './mundo.js';
import { fazMao } from './mao.js';

export const SOPRO = {
  onde: [.015, -.17, -.43], giro: [.5, .12, .1], // a palma na tela (metros e radianos, vistos da câmera)
  sobe: 13, desce: 7,          // pressa da mão pra entrar e pra sair
  fica: .3,                    // quanto do sopro ela ainda acompanha antes de baixar (1 = inteiro, 0 = some na hora)
  luz: .2, brilho: .55,       // o tamanho da luz juntada na palma, e quanto ela clareia a mão
  chao: [3.6, 4.4],            // metros de chão que perdem a cor enquanto você puxa: na fuga e na folha
  grao: 260, longe: [.7, 4.2], // quantos grãos de poeira, e de que distância eles saem do chão
};
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;

export function criarSopro({ cena, cam, mats, tx, poeiraT, j, P, arma, pe, empresta }) {
  const S = SOPRO, pele = mats.mao.clone(); pele.emissive = new T.Color(.72, .86, 1); pele.emissiveIntensity = 0;
  const mao = new T.Group(), h = fazMao(mats, 1.6, 'palma', pele); h.scale.x = -1; h.rotation.set(0, 0, Math.PI / 2); mao.add(h); mao.visible = false; cam.add(mao);
  const luz = new T.Sprite(new T.SpriteMaterial({ map: poeiraT, color: new T.Color(1.2, 1.45, 1.75), blending: T.AdditiveBlending, depthWrite: false, depthTest: false, fog: false })); luz.visible = false; cam.add(luz);
  const n = S.grao, pos = new Float32Array(n * 3), D = Array.from({ length: n }, () => [Math.random() * 6.283, mix(...S.longe, Math.random() ** .8), Math.random(), Math.random() - .5, Math.random() - .5]), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
  const po = new T.Points(g, new T.PointsMaterial({ map: poeiraT, color: 0xc4dcf2, size: .024, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false })); po.frustumCulled = false; po.visible = false; cena.add(po);
  const palma = new T.Vector3(), frente = new T.Vector3(), lado = new T.Vector3(); let k = 0, tirou = false;
  function passo(dt) {
    const puxa = j.puxa > 0, u = puxa ? 1 - j.puxa / j.puxaT : 0, so = j.sopro || 0, quer = puxa || so > 1 - S.fica || j.vazio > 0 ? 1 : 0; j.vazio = Math.max(0, (j.vazio || 0) - dt); // vazio: as primeiras tentativas, só ar. A palma sobe e nada vem do chão
    k += (quer - k) * Math.min(1, dt * (quer ? S.sobe : S.desce)); if (k < .004) k = 0;
    mao.visible = k > 0; if (k) { mao.position.set(S.onde[0], S.onde[1] - (1 - k) * .42, S.onde[2] - so * .05); mao.rotation.set(S.giro[0] + (1 - k) * .5 - so * .12, S.giro[1], S.giro[2]); }
    // a mão esquerda é uma só: a arma desce pra palma subir
    const b = Math.max(k, j.baixa || 0); if (b && arma.visible) { arma.position.y -= b * .85; arma.mao.position.y -= b * .85; } // baixa: plantando a semente, é a mesma mão
    pele.emissiveIntensity = S.brilho * (puxa ? u * u : so * .6);
    const junta = puxa ? lim(u * 1.5 - .3, 0, 1) : so > .5 ? (so - .5) * 2 : 0; luz.visible = junta > .02; if (luz.visible) { const f = puxa ? 0 : (1 - so) * 2.4; luz.position.set(S.onde[0], S.onde[1] + .015 + f * .1, S.onde[2] + .035 - f); luz.scale.setScalar(S.luz * junta * (1 + .12 * Math.sin(j.t * 37)) * (1 + f * 3)); luz.material.opacity = junta; }
    // o chão debaixo do pé perde a cor junto com a puxada. Soltou, a mancha de verdade assume dali (soltarAr)
    if (puxa) { const c = pe(); tirou = true; empresta(c.x, c.z, S.chao[j.fase === 'folha' ? 1 : 0], Math.min(1, u * 1.25)); } else if (tirou) { tirou = false; if (!so) empresta(0, 0, 0, 0); }
    po.visible = puxa || so > .3; if (!po.visible) return; cam.updateMatrixWorld(); palma.set(S.onde[0], S.onde[1] + .015, S.onde[2] + .03).applyMatrix4(cam.matrixWorld); po.material.opacity = puxa ? Math.min(1, u * 5) : (so - .3) * 1.3;
    if (puxa) { D.forEach(([a, d, f], i) => { const q = lim(u * 1.75 - f * .75, 0, 1), s = q * q * (3 - 2 * q), b = a + q * 1.1, x = P.x + Math.cos(b) * d, z = P.z + Math.sin(b) * d; pos[i * 3] = mix(x, palma.x, s * s); pos[i * 3 + 1] = mix(altura(x, z) + .04 + q * .5, palma.y, s * s); pos[i * 3 + 2] = mix(z, palma.z, s * s); }); }
    else { const v = (1 - so) * 7; frente.set(0, .05, -1).transformDirection(cam.matrixWorld); lado.set(1, 0, 0).transformDirection(cam.matrixWorld); D.forEach(([, , f, a, b], i) => { const r = v * (.35 + f * .65), e = r * .55; pos[i * 3] = palma.x + frente.x * r + lado.x * a * e; pos[i * 3 + 1] = palma.y + frente.y * r + b * e * .7 - r * r * .02; pos[i * 3 + 2] = palma.z + frente.z * r + lado.z * a * e; }); }
    g.attributes.position.needsUpdate = true;
  }
  const zera = () => { k = 0; tirou = false; mao.visible = luz.visible = po.visible = false; };
  return { passo, zera, mao, h };
}
