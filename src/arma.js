// O corta-pavio na mão esquerda de Potaba: a lâmina, o olho de quartzo e a mão que segura. Quem mexe com ele na luta é luta.js; os números moram no quadro LUTA.arma.
// (pedido do Juan) a arma pode ser "uma espada, alguma adaga, uma coisa mais agressiva", com "modelo em 3D bem legal, bem detalhado", "e das mãos dele também".
// (ideia da IA, sem o sim do Juan) espada e adaga como a gente conhece são de outro lugar; aqui é lâmina de cobre batido do Ferreiro: larga na ponta, com um bico
// pra enganchar o vidro do lampião, três furos que assobiam no golpe e um olho de quartzo. Ela corta pavio, não gente: lampião de pavio cortado apaga, e a regra do
// jogo continua "você apaga lampião, ninguém morre". A forma e a pintura da lâmina vieram do Meshy (modelos/lamina.glb); o olho e a mão são daqui.
import * as T from '../lib/three.js';
import { fazMao } from './mao.js';

// O reflexo que o cobre precisa pra parecer cobre. A cena não tem céu de reflexo (ia pesar em tudo), então só a lâmina leva um, pintado aqui:
// céu frio em cima, chão escuro embaixo e uma brasa de um lado. Conforme você vira, a brasa passeia no metal.
function reflexo() {
  const face = (pinta) => { const c = document.createElement('canvas'); c.width = c.height = 32; pinta(c.getContext('2d')); return c; };
  const lado = (brasa) => face((g) => { const d = g.createLinearGradient(0, 0, 0, 32); d.addColorStop(0, '#9db0d2'); d.addColorStop(.48, '#4a556e'); d.addColorStop(.54, '#33261a'); d.addColorStop(1, '#100b08'); g.fillStyle = d; g.fillRect(0, 0, 32, 32);
    if (brasa) { const r = g.createRadialGradient(16, 14, 0, 16, 14, 13); r.addColorStop(0, 'rgba(255,226,170,1)'); r.addColorStop(.4, 'rgba(255,176,96,.7)'); r.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); } });
  const cheio = (cor) => face((g) => { g.fillStyle = cor; g.fillRect(0, 0, 32, 32); });
  const t = new T.CubeTexture([lado(true), lado(false), cheio('#c4d2ea'), cheio('#0c0907'), lado(false), lado(true)]); t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t;
}

// O contorno da lâmina, sem cabo: dorso, bico, barriga do fio e os três furos. Serve de reserva aqui e de lâmina esperando cabo no varal da forja (oficios.js)
export function formaLamina() {
  const s = new T.Shape(); s.moveTo(-.011, .15); s.lineTo(-.008, .26); s.quadraticCurveTo(-.004, .4, .006, .5); s.quadraticCurveTo(.02, .6, .08, .592); s.quadraticCurveTo(.135, .585, .153, .535); // o dorso sobe e vira o bico
  s.quadraticCurveTo(.132, .55, .118, .51); s.quadraticCurveTo(.165, .47, .155, .4); s.quadraticCurveTo(.13, .27, .024, .15); s.lineTo(-.011, .15);                                              // a barriga do fio desce até o cabo
  for (const y of [.37, .41, .45]) { const f = new T.Path(); f.absarc(.016 + (y - .37) * .12, y, .0075, 0, Math.PI * 2, true); s.holes.push(f); }
  return new T.ExtrudeGeometry(s, { depth: .006, bevelEnabled: true, bevelThickness: .0025, bevelSize: .004, bevelSegments: 1, curveSegments: 10 }).translate(0, 0, -.003);
}

// A lâmina de reserva, feita aqui, até o arquivo chegar (ou se ele faltar): o mesmo desenho, mais simples
function reserva(cobre) {
  const g = new T.Group(), folha = new T.Mesh(formaLamina(), cobre);
  const cabo = new T.Mesh(new T.CylinderGeometry(.0155, .0165, .27, 10).translate(0, .02, 0), new T.MeshStandardMaterial({ color: 0x4a2c1c, roughness: .9, emissive: 0x1c0f08, fog: false }));
  const fio = new T.Mesh(T.mergeGeometries([-.1, .09, .1].map((y) => new T.TorusGeometry(.0165, .004, 5, 12).rotateX(Math.PI / 2).translate(0, y, 0))), new T.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 1, emissive: 0x4a4434, fog: false }));
  const tampa = new T.Mesh(new T.LatheGeometry([[.016, -.115], [.019, -.14], [.026, -.165], [.034, -.18], [0, -.176]].map(([r, y]) => new T.Vector2(r, y)), 14), cobre);
  g.add(folha, cabo, fio, tampa); return g;
}

// A: o quadro LUTA.arma. Devolve o grupo já preso na câmera, com posa([x, y, z, inclina, vira, tomba, giro da lâmina no punho]), dia(0 a 1) e some()
export function criarArma({ cam, mats, A }) {
  const g = new T.Group(), lam = new T.Group(), env = reflexo(); g.rotation.order = 'YXZ'; g.add(lam);
  const cobre = new T.MeshStandardMaterial({ color: 0xb5652e, metalness: .9, roughness: .36, envMap: env, envMapIntensity: A.reflexo[0], emissive: 0x4a1e08, emissiveIntensity: .5, side: T.DoubleSide, fog: false });
  let corpo = reserva(cobre), metal = [cobre]; lam.add(corpo); lam.scale.setScalar(A.tam);
  // o olho de quartzo: uma lente dos dois lados da lâmina, acesa por dentro
  const O = A.olho, olho = new T.Mesh(new T.SphereGeometry(1, 18, 12), new T.MeshStandardMaterial({ color: 0xd9903c, roughness: .2, emissive: 0xc86414, emissiveIntensity: O.brilho, envMap: env, envMapIntensity: .5, fog: false }));
  olho.position.set(O.onde[0], O.onde[1], O.onde[2]); olho.scale.set(O.raio, O.raio, O.fundo); lam.add(olho);
  // a mão esquerda: a direita espelhada, fechada no cabo. Ela não vai colada na lâmina: o antebraço aponta sempre pro cotovelo (que fica fora da tela, embaixo
  // à esquerda) e o punho gira pra acompanhar o cabo o quanto dá. Sem isso, no meio do golpe o braço atravessava a tela inteira.
  const mao = fazMao(mats, A.braco); mao.scale.x = -1; mao.visible = false; cam.add(mao);
  const BRACO = new T.Vector3(-.552, -.434, .711).normalize(), CABO = new T.Vector3(0, 1, 0), v = () => new T.Vector3(), h = v(), e = v(), punho = v(), cot = v(), tmp = v(), tmp2 = v(), M0 = new T.Matrix4(), M1 = new T.Matrix4();
  const base = (a, b, m) => { tmp.copy(b).addScaledVector(a, -b.dot(a)); if (tmp.lengthSq() < 1e-5) return false; tmp.normalize(); m.makeBasis(a, tmp, tmp2.copy(a).cross(tmp)); return true; };
  base(BRACO, CABO, M0); M0.transpose();
  // o cotovelo sai da pose parada: é onde o antebraço acabaria com a mão colada no cabo. Assim, parada, a mão fecha certinho
  const R = A.parada, q0 = new T.Quaternion().setFromEuler(new T.Euler(R[3], R[4], R[5], 'YXZ')), p0 = new T.Vector3(R[0], R[1], R[2]), cot0 = p0.clone().addScaledVector(BRACO.clone().applyQuaternion(q0), .5);
  g.pronta = new T.GLTFLoader().loadAsync('modelos/lamina.glb').then((arq) => { const novo = arq.scene; metal = [];
    novo.traverse((q) => { if (!q.isMesh) return; q.castShadow = false; q.frustumCulled = false; const m = q.material; if (m.map) m.map.anisotropy = 8; m.color.setRGB(A.tom[0], A.tom[1], A.tom[2]); Object.assign(m, { envMap: env, envMapIntensity: A.reflexo[0], emissive: new T.Color(A.tom[0], A.tom[1], A.tom[2]), emissiveMap: m.map, emissiveIntensity: A.brilho[0], fog: false }); metal.push(m); });
    lam.remove(corpo); corpo.traverse((q) => { if (q.isMesh) q.geometry.dispose(); }); corpo = novo; lam.add(corpo); return true; }).catch((e) => { console.warn('arma: fica a lâmina de código', e); return false; });
  g.posa = (p) => { g.position.set(p[0], p[1], p[2]); g.rotation.set(p[3], p[4], p[5]); lam.rotation.y = p[6]; mao.visible = g.visible;
    h.copy(CABO).applyQuaternion(g.quaternion); punho.copy(g.position).addScaledVector(h, A.mao); cot.copy(cot0).addScaledVector(tmp.copy(punho).sub(p0), A.segue); e.copy(cot).sub(punho).normalize();
    if (base(e, h, M1)) mao.quaternion.setFromRotationMatrix(M1.multiply(M0)); mao.position.copy(punho); };
  g.some = () => { g.visible = mao.visible = false; };
  g.dia = (k) => { const v = A.reflexo[0] + (A.reflexo[1] - A.reflexo[0]) * k, b = A.brilho[0] + (A.brilho[1] - A.brilho[0]) * k; for (const m of metal) { m.envMapIntensity = v; if (m.emissiveMap) m.emissiveIntensity = b; } mats.mao.emissiveIntensity = mats.pele.emissiveIntensity = (A.pele || 0) * k; };
  g.olho = olho; g.lam = lam; g.mao = mao; g.visible = false; cam.add(g); return g;
}
