// O rádio da vó: um pote que fala. É dele que vem a voz do final.
// (pedido do Juan) os objetos importantes em 3D, feitos no Meshy: a forma e a pintura do pote vieram de lá (modelos/radio.glb).
// (ideia da IA, sem o sim do Juan) O de antes era um rádio nosso, de caixa com dois botões e uma mola de cobre por cima. Este sai das mãos daqui: barro da Oleira deitado
// numa rodilha de palha, a boca virada pra quem ouve, com trama de algodão esticada, e em cima um cristal de quartzo dentro de uma volta de cobre. Os três grampos de cobre
// na emenda são do Ferreiro, que diz: "Abri três vezes. Aquilo não fala mais."
// O cristal, o cobre enrolado e a luz são feitos aqui, porque é isso que acende sozinho.
import * as T from '../lib/three.js';
export const POTE = {
  cristal: [0, .344, .008],   // onde o cristal nasce, dentro do copo de cobre (em metros, a partir da rodilha)
  boca: [0, .176, .19],       // o meio da trama, por onde a voz sai
  luz: [.05, .34, .62],       // de onde a luz dele bate na prateleira
  brilho: [.3, .17],          // o halo em volta do cristal e o da boca, por unidade de luz
};
const V2 = (l) => l.map(([r, y]) => new T.Vector2(r, y));
export function fazRadio(tx, mat) {
  const o = new T.Group(), corpo = new T.Group(), cobre = new T.MeshStandardMaterial({ color: 0xb8733a, roughness: .38, metalness: .5 }); o.add(corpo);
  const me = (g, m, pai, x = 0, y = 0, z = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.receiveShadow = true; pai.add(q); return q; };
  // o pote de código: segura o lugar até o arquivo chegar, e fica se ele faltar
  { const trama = new T.MeshStandardMaterial({ map: tx.trama || null, color: 0xdccba6, roughness: 1 });
    me(new T.SphereGeometry(.16, 24, 16), mat.barro, corpo, 0, .176, -.013); me(new T.TorusGeometry(.124, .021, 8, 30), mat.barro, corpo, 0, .176, .112); me(new T.CircleGeometry(.122, 30), trama, corpo, 0, .176, .122);
    me(new T.TorusGeometry(.105, .024, 8, 26), trama, corpo, 0, .024).rotation.x = Math.PI / 2; me(new T.CylinderGeometry(.056, .042, .024, 18, 1, true), Object.assign(cobre.clone(), { side: T.DoubleSide }), corpo, 0, .354, .008); }
  // três pontas de quartzo nascendo juntas, e o cobre enrolado em volta delas
  const quartzo = new T.MeshStandardMaterial({ color: 0xe4dccd, roughness: .16, flatShading: true, emissive: 0xffb866, emissiveIntensity: 0 }), cr = new T.Group(); cr.position.set(...POTE.cristal); o.add(cr);
  const ponta = (r, h, x, z, t) => { me(new T.LatheGeometry(V2([[0, 0], [r * .9, 0], [r, h * .7], [0, h]]), 6), quartzo, cr, x, 0, z).rotation.z = t; };
  ponta(.021, .125, 0, 0, .05); ponta(.012, .078, .021, .006, -.24); ponta(.01, .06, -.018, .009, .27);
  { const pts = []; for (let i = 0; i <= 80; i++) { const u = i / 80, a = u * 6.283 * 5 + 1, r = .043 - u * .007; pts.push(new T.Vector3(Math.cos(a) * r, .008 + u * .082, Math.sin(a) * r)); } pts.push(new T.Vector3(.03, .104, .026), new T.Vector3(.05, .112, .03)); me(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 130, .0033, 5), cobre, cr); }
  const halo = (x, y, z, e) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, color: 0xffb866, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })); s.position.set(x, y, z); s.scale.setScalar(e); o.add(s); return s; };
  const alto = halo(POTE.cristal[0], POTE.cristal[1] + .06, .06, .7), boca = halo(...POTE.boca, .42);
  // k: quanto acende (0 apagado). fala: 0 a 1, a boca treme junto com a voz
  o.luz = 0; o.acende = (k, fala = 0) => { o.luz = quartzo.emissiveIntensity = k; alto.material.opacity = k * POTE.brilho[0]; boca.material.opacity = k * POTE.brilho[1] * (1 + fala * .9); alto.visible = boca.visible = k > .01; };
  o.pronto = new T.GLTFLoader().loadAsync('modelos/radio.glb').then((a) => { let m = null; a.scene.traverse((q) => { if (q.isMesh && !m) m = q; }); m.material.metalness = .5; m.material.map.anisotropy = 4; m.receiveShadow = true; o.remove(corpo); o.add(m); return true; }).catch((e) => { console.warn('rádio: fica o de código', e); return false; });
  o.acende(0); return o;
}
