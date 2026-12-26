// O corpo do caçador. O modelo 3D vem de arte/cacador-vigilia-andando.glb; se ele não carregar, entra o boneco antigo, feito de peças.
import * as T from '../lib/three.js';
import { mergeGeometries } from '../lib/three.js';
import { fazLampiao, LAMPIAO } from './lampiao.js';
const V = (x, y, z) => new T.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k;

// números do corpo novo
// Movimentos de luta que o arquivo do corpo ainda não tem. A luta pede pelo nome da esquerda (k.pose); se o clipe com esse nome existir no .glb, toca ele; se não, vale o da direita.
export const RESERVA = { aviso: 'encarar', tonto: 'encarar', acordar: 'encarar', quebrar: 'encarar', lancar: 'encarar', apagado: 'encarar', levantar: 'encarar', batida: 'encarar', varrida: 'encarar', anel: 'encarar', bote: 'encarar' };

// ---------- POSES de luta feitas no código ----------
// Enquanto o arquivo do corpo não traz esses movimentos, cada um é uma pose montada osso por osso por cima do "encarar".
// Os ângulos são do ponto de vista do boneco: [x, y, z] em radianos. x positivo dobra pra frente (no braço, x negativo levanta pela frente);
// y positivo gira pra esquerda dele; z positivo abre o braço esquerdo (negativo abre o direito, o do lampião). Quanto o corpo abaixa sai sozinho: ele desce até o pé ou o joelho encostar no chão.
const ORDEM = ['Waist', 'Spine01', 'Spine02', 'NeckTwist01', 'Head', 'R_Clavicle', 'R_Upperarm', 'R_Forearm', 'L_Clavicle', 'L_Upperarm', 'L_Forearm', 'R_Thigh', 'R_Calf', 'R_Foot', 'L_Thigh', 'L_Calf', 'L_Foot'];
// onde o corpo encosta no chão: o osso e a altura dele quando encosta (tornozelo, ponta do pé e, de joelho, a canela), no tamanho 1
const APOIO = { L_Foot: .125, R_Foot: .125, L_ToeBase: .031, R_ToeBase: .031, L_Calf: .055, R_Calf: .055 };
const agacha = (a) => ({ R_Thigh: [-a, 0, 0], L_Thigh: [-a, 0, 0], R_Calf: [2 * a, 0, 0], L_Calf: [2 * a, 0, 0], R_Foot: [-a, 0, 0], L_Foot: [-a, 0, 0] });
const vezes = (p, u) => { const o = {}; for (const n in p) o[n] = p[n].map((v) => v * u); return o; };
const ERGUE = { ...agacha(.22), Waist: [-.1, 0, 0], Spine01: [-.16, 0, 0], Spine02: [-.16, 0, 0], Head: [-.1, 0, 0], R_Upperarm: [-2.55, 0, -.2], R_Forearm: [-.25, 0, 0], L_Upperarm: [.3, 0, .55] };
const AVISO = {
  batida: ERGUE,                                                                                                                   // ergue o lampião acima da cabeça
  bote: { ...agacha(.8), Waist: [.45, 0, 0], Spine01: [.25, 0, 0], Head: [-.6, 0, 0], L_Upperarm: [.95, 0, .25], L_Forearm: [-.5, 0, 0], R_Upperarm: [.7, 0, -.25] }, // encolhe como quem vai saltar
  lancar: { ...agacha(.2), Waist: [-.1, .2, 0], Spine01: [0, .35, 0], Spine02: [0, .3, 0], Head: [0, -.75, 0], L_Upperarm: [.75, 0, .45], L_Forearm: [-.4, 0, 0] },     // puxa a vara pra trás
  varrida: { ...agacha(.3), Waist: [0, -.2, 0], Spine01: [0, -.45, 0], Spine02: [0, -.4, 0], Head: [0, .9, 0], R_Upperarm: [.2, -.3, -1.35], L_Upperarm: [0, 0, .5] },  // leva o lampião lá pra trás, de lado
  anel: { ...agacha(.2), Spine01: [-.15, 0, 0], Spine02: [-.15, 0, 0], Head: [-.25, 0, 0], R_Upperarm: [-2.6, 0, -.25], L_Upperarm: [-2.6, 0, .25] },                  // os dois braços pro alto
};
// a caída do bote: joelho dobrado, corpo pra frente e a mão livre quase no chão. ritmo: chega nela depressa, por segundo
const POUSO = { ritmo: 17, ...agacha(.82), Waist: [.5, 0, 0], Spine01: [.3, 0, 0], Spine02: [.15, 0, 0], Head: [-.7, 0, 0], L_Upperarm: [-.75, 0, .15], L_Forearm: [.1, 0, 0], R_Upperarm: [.35, 0, -.55] };
export const POSES = {
  aviso: (u, s, k) => vezes(AVISO[k.vem] || ERGUE, u),
  batida: () => ({ ...agacha(.6), Waist: [.35, 0, 0], Spine01: [.45, 0, 0], Spine02: [.4, 0, 0], Head: [-.45, 0, 0], R_Upperarm: [-1.95, 0, -.08], L_Upperarm: [.5, 0, .6] }),
  bote: () => ({ voa: .34, Waist: [.12, 0, 0], Spine01: [.12, 0, 0], Spine02: [.1, 0, 0], Head: [-.8, 0, 0], R_Upperarm: [-2.6, 0, -.12], L_Upperarm: [-2.6, 0, .12], R_Thigh: [.55, 0, 0], L_Thigh: [.1, 0, 0], R_Calf: [.1, 0, 0], L_Calf: [.75, 0, 0], R_Foot: [.5, 0, 0], L_Foot: [.5, 0, 0] }), // esticado no ar: voa é quanto o pé pode ficar do chão, em metros
  lancar: () => ({ ...agacha(.3), Waist: [.25, -.15, 0], Spine01: [.1, -.35, 0], Spine02: [0, -.3, 0], Head: [-.2, .6, 0], L_Upperarm: [-1.7, 0, .1], L_Forearm: [-.2, 0, 0] }),
  varrida: () => ({ ...agacha(.42), Waist: [.15, .25, 0], Spine01: [0, .55, 0], Spine02: [0, .5, 0], Head: [0, -.85, 0], R_Upperarm: [0, 1.5, -1.35], L_Upperarm: [.3, 0, .7] }),
  anel: () => ({ ...agacha(.72), Waist: [.4, 0, 0], Spine01: [.45, 0, 0], Spine02: [.35, 0, 0], Head: [-.5, 0, 0], R_Upperarm: [-1.95, 0, -.1], L_Upperarm: [-1.95, 0, .1] }),
  levantar: (u, s, k) => k.vem === 'bote' && s < .42 ? POUSO : {},                                                                    // volta devagar da pose do golpe; depois do bote, primeiro amortece agachado
  tonto: (u, s) => ({ ...agacha(.2), Waist: [0, 0, .1 * Math.sin(s * 7)], Spine01: [-.14, .2, 0], Head: [.35, .5, 0], L_Upperarm: [-1.35, 0, -.45], L_Forearm: [-.95, .3, 0], R_Upperarm: [.3, 0, -.3] }), // mão na testa da máscara, sem atravessar
  // primeiro a pancada arranca ele do chão, torcido pro lado do golpe; só depois os joelhos batem
  apagado: (u, s, k) => s < (k.chefe ? .3 : .34) ? { ritmo: 22, voa: k.chefe ? 0 : .13, Waist: [-.3, .15 * (k.lance_ || 1), 0], Spine01: [-.42, .4 * (k.lance_ || 1), 0], Spine02: [-.2, .3 * (k.lance_ || 1), 0], Head: [.3, .5 * (k.lance_ || 1), .2 * (k.lance_ || 1)], R_Upperarm: [-1.15, 0, -.5], L_Upperarm: [-1.05, 0, .6], R_Forearm: [-.3, 0, 0], L_Forearm: [-.4, 0, 0], R_Thigh: [-.55, 0, 0], L_Thigh: [-.25, 0, 0], R_Calf: [.35, 0, 0], L_Calf: [.5, 0, 0] } : s < .62 ? { ritmo: 13, R_Thigh: [-.35, 0, 0], L_Thigh: [-.35, 0, 0], R_Calf: [2.05, 0, 0], L_Calf: [2.05, 0, 0], R_Foot: [-.7, 0, 0], L_Foot: [-.7, 0, 0], Waist: [.5, 0, 0], Spine01: [.4, 0, 0], Spine02: [.3, 0, 0], Head: [.6, 0, 0], R_Upperarm: [.2, 0, -.2], L_Upperarm: [-.5, 0, .3] } : ({ R_Thigh: [-.15, 0, 0], L_Thigh: [-.15, 0, 0], R_Calf: [1.9, 0, 0], L_Calf: [1.9, 0, 0], R_Foot: [-.7, 0, 0], L_Foot: [-.7, 0, 0], Waist: [.2, 0, 0], Spine01: [.2, 0, 0], Spine02: [.15, 0, 0], Head: [.45, 0, 0], R_Upperarm: [.35, 0, 0], R_Forearm: [.3, 0, 0], L_Upperarm: [.1, 0, 0] }), // de joelhos, cabeça baixa
  quebrar: (u, s) => s < .9 ? { Head: [.2, 0, 0], R_Upperarm: [-1.5, 0, .3], R_Forearm: [-.9, 0, 0], L_Upperarm: [-1.3, 0, -.5], L_Forearm: [-1, 0, 0] }
    : { ...agacha(.25), Spine01: [-.3, 0, .04 * Math.sin(s * 31)], Spine02: [-.3, 0, 0], Head: [-.5, 0, 0], R_Upperarm: [-.3, 0, -1.5], L_Upperarm: [-.3, 0, 1.5] }, // segura o lampião com as duas mãos, quebra o vidro e abre os braços
  acordar: (u, s) => vezes({ Head: [-.3, 0, 0], Spine01: [-.1, 0, 0], R_Upperarm: [-.9, 0, 0], R_Forearm: [-.5, 0, 0] }, Math.min(1, s * 2)),
};
const LEVAR = { Waist: [-.16, .12, 0], Spine01: [-.3, .38, 0], Spine02: [-.1, .25, 0], Head: [-.2, .45, .3], L_Upperarm: [-.3, 0, .6], R_Upperarm: [-.3, 0, -.45], R_Thigh: [.3, 0, 0], L_Thigh: [-.25, 0, 0], L_Calf: [.4, 0, 0] }; // o y e o z viram pro lado de onde veio o golpe
      // tranco quando o bordão acerta
const RITMO = { aviso: 14, batida: 30, bote: 30, lancar: 30, varrida: 24, anel: 30, levantar: 3.2, tonto: 12, apagado: 5, quebrar: 9, acordar: 6 }; // quão depressa ele chega na pose (por segundo)
const CORPO = {
  arquivo: './arte/cacador-vigilia-andando.glb', espera: 15000,  // milissegundos esperando o modelo depois que o resto carregou
  escala: 2.2,
  anda: 1.58, corre: 5.35,       // metros por segundo em que o pé não patina, medidos no pé apoiado já na escala 2,2. Mudou a escala, muda junto
  troca: .15,                    // segundos pra passar de um movimento pro outro
  passada: .9, casa: .64,        // o andar repete a passada a cada .9 s; em .64 a pose é igual à do começo do travar
  brilho: .35,                   // quanto a cor dele aparece no escuro, sem luz nenhuma em cima
};
const PERNAS = /^(BoneRoot|Hip|Pelvis|[LR]_(Thigh|Calf|Foot|Toe|Knee))/;

// baixa uma vez e monta um corpo por caçador. A imagem, a malha e o material são os mesmos pros três
export async function carregarCorpos(quantos) {
  const dados = await (async () => { const q = await fetch(CORPO.arquivo); if (!q.ok) throw new Error('modelo ' + q.status); return q.arrayBuffer(); })();
  const ld = new T.GLTFLoader(); let imagem = null;
  ld.register((p) => { p.textureLoader = new T.TextureLoader(p.options.manager); return { name: 'imagem-dividida', loadTexture: () => imagem && Promise.resolve(imagem) }; });
  const corpos = []; let malha = null, clipes = null;
  for (let i = 0; i < quantos; i++) {
    const g = await ld.parseAsync(dados.slice(0), ''), m = g.scene.getObjectByProperty('isSkinnedMesh', true);
    if (!malha) {
      if (!m.material.map) throw new Error('modelo sem imagem');
      malha = m; imagem = m.material.map; imagem.anisotropy = 4; Object.assign(m.material, { emissive: new T.Color(0xffffff), emissiveMap: imagem, emissiveIntensity: CORPO.brilho, roughness: .9 });
      // tira as trilhas que só repetem a pose parada (nove em cada dez): menos conta por quadro
      clipes = {}; for (const c of g.animations) { c.tracks = c.tracks.filter((t) => { const n = T.PropertyBinding.parseTrackName(t.name), o = g.scene.getObjectByName(n.nodeName), b = o[n.propertyName].toArray(), z = b.length; return t.values.some((v, k) => Math.abs(v - b[k % z]) > 1e-3); }); clipes[c.name] = c; }
      for (const n of ['andar', 'correr', 'encarar', 'farejar', 'travar-esquerda', 'travar-direita']) if (!clipes[n]) throw new Error('modelo sem ' + n);
      const parte = (c, n, pernas) => new T.AnimationClip(n, c.duration, c.tracks.filter((t) => PERNAS.test(t.name) === pernas)); clipes.pernas = parte(clipes.andar, 'pernas', true); clipes.tronco = parte(clipes.farejar, 'tronco', false);
    } else { m.geometry.dispose(); m.geometry = malha.geometry; m.material = malha.material; }
    corpos.push({ cena: g.scene, malha: m, clipes });
  }
  return corpos;
}
// ---------- a roupa de cada um ----------
// Todos têm o mesmo esqueleto e os mesmos movimentos; o que muda é o corpo vestido nele (ferramentas/vestir_esqueleto.py). O Batedor é o corpo de origem. Se faltar o arquivo, o mascarado fica com o corpo dele.
export const ROUPA = { trancado: 'modelos/trancado.glb', breu: 'modelos/lanca-breu.glb', chefe: 'modelos/acendedor.glb' };
const roupas = {};
export const carregarRoupa = (nome) => roupas[nome] ||= !ROUPA[nome] ? Promise.resolve(null) : new T.GLTFLoader().loadAsync(ROUPA[nome]).then((g) => {
  const m = g.scene.getObjectByProperty('isSkinnedMesh', true), im = m.material.map; im.anisotropy = 4; Object.assign(m.material, { emissive: new T.Color(0xffffff), emissiveMap: im, emissiveIntensity: CORPO.brilho, roughness: .9 }); return m;
}).catch((e) => { console.warn('roupa do ' + nome + ': fica o corpo do Batedor.', e); return null; });
// espera o modelo sem prender o jogo: deu erro ou demorou demais, devolve null e o boneco antigo entra
export const corposOuNada = (promessa) => Promise.race([promessa, new Promise((ok) => setTimeout(ok, CORPO.espera, null))]).catch((e) => { console.warn('Caçador: usando o boneco antigo.', e); return null; });

export function criarCacadores(cena, quantos, tx, corpos) {
  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 1, ...o });
  const mCapa = mat(0x3a4a46, { map: tx.trama }), mPreto = mat(0x141c1e), mRuivo = mat(0xd0713a, { emissive: 0x6a3014, emissiveIntensity: .6 }), mOsso = mat(0xe8dcc0, { emissive: 0x6a6048, emissiveIntensity: .55 }), mBreu = new T.MeshBasicMaterial({ color: 0x080504 }), mCobre = mat(0xb98345, { metalness: .4, roughness: .5 });
  // máscara com dois furos de olho
  const gMasc = (() => { const f = new T.Shape(); f.moveTo(0, .2); f.bezierCurveTo(.17, .2, .2, .08, .15, -.04); f.bezierCurveTo(.12, -.18, .09, -.28, .06, -.36); f.quadraticCurveTo(0, -.4, -.06, -.36); f.bezierCurveTo(-.09, -.28, -.12, -.18, -.15, -.04); f.bezierCurveTo(-.2, .08, -.17, .2, 0, .2); for (const s of [-1, 1]) { const h = new T.Path(); h.absellipse(s * .078, .03, .042, .032, 0, 6.283, true, s * .4); f.holes.push(h); } return new T.ExtrudeGeometry(f, { depth: .06, bevelEnabled: true, bevelSize: .02, bevelThickness: .03, bevelSegments: 2 }); })();
  // orelha do lobo-guará: grande, em pé, um pouco aberta pra fora
  const gOre = (() => { const f = new T.Shape(); f.moveTo(-.075, 0); f.bezierCurveTo(-.09, .16, -.03, .34, .07, .44); f.bezierCurveTo(.15, .3, .15, .12, .09, -.03); f.lineTo(-.075, 0); return new T.ExtrudeGeometry(f, { depth: .035, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1 }); })();
  const gCapa = new T.LatheGeometry([[.4, .62], [.36, 1], [.33, 1.35], [.27, 1.55], [.1, 1.66], [.02, 1.67]].map(([a, b]) => new T.Vector2(a, b)), 16);
  // facho: cone de luz fraquinho saindo do lampião, pra você ver de longe pra onde ele olha
  const gFacho = (() => { const h = 7, g = new T.CylinderGeometry(.06, 2.1, h, 20, 6, true); g.translate(0, -h / 2, 0); g.rotateX(-Math.PI / 2); const p = g.attributes.position, c = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) c.set([1, 1, 1, Math.pow(Math.max(0, 1 - p.getZ(i) / h), 1.6)], i * 4); g.setAttribute('color', new T.BufferAttribute(c, 4)); return g; })();
  // junta as peças do mesmo material que se mexem juntas: menos ordem de desenho, mais leve no tablet
  const junta = (g) => { const l = new Map(); for (const o of g.children) if (o.isMesh && o.castShadow) l.set(o.material, [...(l.get(o.material) || []), o]); for (const [m, os] of l) { if (os.length < 2) continue; const q = new T.Mesh(mergeGeometries(os.map((o) => { o.updateMatrix(); const c = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); return c.applyMatrix4(o.matrix); })), m); q.castShadow = true; for (const o of os) g.remove(o); g.add(q); } };
  // o halo fica na profundidade de quem tá 70 cm mais perto de você: no lugar do lampião ele cortava o corpo no meio, com uma linha reta
  const naFrente = (s) => { s.vertexShader = s.vertexShader.replace('#include <logdepthbuf_vertex>', 'vec4 perto = projectionMatrix * vec4(mvPosition.xy, min(mvPosition.z + .7, -.12), 1.); gl_Position.z = perto.z / perto.w * gl_Position.w;\n#include <logdepthbuf_vertex>'); };
  const fazHalo = () => { const m = new T.SpriteMaterial({ map: tx.halo, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: .7 }); m.onBeforeCompile = naFrente; m.customProgramCacheKey = () => 'halo'; return new T.Sprite(m); };
  const fazFacho = () => new T.Mesh(gFacho, new T.MeshBasicMaterial({ vertexColors: true, color: 0xffc873, transparent: true, opacity: .1, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false }));
  // cipó que prende ele quando o branco pega
  const fazCipo = () => { const vin = new T.Group(), mv = mat(0xcfdad6, { emissive: 0x7f9296, emissiveIntensity: .8 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; vin.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[.8, 0, 0], [.52, .5, .9], [.42, 1, 1.8], [.32, 1.45, 2.7]].map(([d, y, t]) => V(Math.cos(a + t) * d, y, Math.sin(a + t) * d))), 14, .032, 5), mv)); } vin.visible = false; return vin; };

  // ---------- corpo novo: o modelo 3D ----------
// o lampião vem de lampiao.js: o mesmo objeto da vila
  const fazModelo = ({ cena: corpo, malha, clipes }) => {
    const o = new T.Group(), b = new T.Group(), vira = new T.Group(); o.add(b); b.add(vira); vira.rotation.y = -Math.PI / 2; corpo.scale.setScalar(CORPO.escala); vira.add(corpo);
    // caixa fixa que cabe qualquer movimento: fora da tela ele não é desenhado
    malha.castShadow = true; malha.boundingSphere = new T.Sphere(V(0, .5, 0), .85);
    const mao = corpo.getObjectByName('R_Hand'), lamp = fazLampiao(), halo = fazHalo(), facho = fazFacho(), vin = fazCipo(); lamp.scale.setScalar(1 / CORPO.escala); lamp.position.set(0, .075, 0); mao.add(lamp);
    halo.position.y = -LAMPIAO.luz; lamp.add(halo); facho.rotation.order = 'YXZ'; facho.rotation.x = .055; o.add(facho, vin);
    const mx = new T.AnimationMixer(corpo), ac = (c) => { const a = mx.clipAction(c); a.setEffectiveWeight(0); return a; };
    // cada movimento: as ações que ele toca e a força dele agora. Farejar andando usa as pernas de um e o tronco do outro, pro pé não patinar
    const MOV = Object.fromEntries(Object.entries({ andar: ['andar'], correr: ['correr'], encarar: ['encarar'], farejar: ['farejar'], 'farejar-andando': ['pernas', 'tronco'], 'travar-esquerda': ['travar-esquerda'], 'travar-direita': ['travar-direita'] }).map(([n, l]) => [n, { l: l.map((x) => ac(clipes[x])), p: 0 }]));
    for (const n in RESERVA) if (clipes[n]) MOV[n] = { l: [ac(clipes[n])], p: 0 }; // movimento de luta que já veio no arquivo entra sozinho
    const q = new T.Quaternion(), q2 = new T.Quaternion(), p = V(0, 0, 0), eixo = V(0, 1, 0), LUZ = V(0, -LAMPIAO.luz, 0);
    const OSSO = {}, agora = {}, salvo = {}, PES = Object.fromEntries(Object.keys(APOIO).map((n) => [n, corpo.getObjectByName(n)])); for (const n of ORDEM) { OSSO[n] = corpo.getObjectByName(n); agora[n] = [0, 0, 0]; salvo[n] = OSSO[n] ? OSSO[n].quaternion.clone() : null; }
    const qb = new T.Quaternion(), qbi = new T.Quaternion(), qp = new T.Quaternion(), qd = new T.Quaternion(), qt = new T.Quaternion(), eu = new T.Euler(), VAZIA = {}; let poseQual = null, poseT = 0, desce = 0, voa = 0, mexida = false;
    const k = { o, b, malha, lamp, halo, facho, vin, fase: 0, ang: 0, vel: 0, modelo: true, qual: '', luz: V(0, 0, 0), MOV, osso: (n) => corpo.getObjectByName(n), desce: 0 };
    // troca o corpo sem trocar o esqueleto: osso muda de comprimento (ombro largo é largo), a rotação e os movimentos ficam. O Hip é o único que os movimentos tiram do lugar
    k.veste = (r) => { if (!r || !k.modelo) return; malha.geometry = r.geometry; malha.material = r.material; malha.skeleton.bones.forEach((os, i) => { if (os.name !== 'Hip') os.position.copy(r.skeleton.bones[i].position); }); malha.skeleton.boneInverses = r.skeleton.boneInverses; k.vestido = true; };
    k.naPassada = () => { const f = MOV.andar.l[0].time % CORPO.passada - CORPO.casa; return MOV.andar.p > .9 && f > -.03 && f < .06; };
    k.mexe = (dt) => {
      if (mexida) { for (const n of ORDEM) if (OSSO[n]) OSSO[n].quaternion.copy(salvo[n]); mexida = false; } // devolve os ossos como o movimento deixou, antes de ele andar mais um quadro
      const anda = k.vel > .2, pose = k.pose && (MOV[k.pose] ? k.pose : RESERVA[k.pose]), qual = pose && MOV[pose] ? pose : k.est === 'trava' ? (k.lado > 0 ? 'travar-esquerda' : 'travar-direita') : k.est === 'corre' && anda ? 'correr' : k.abaixa ? (anda ? 'farejar-andando' : 'farejar') : anda ? 'andar' : 'encarar', novo = MOV[qual];
      if (qual !== k.qual) {
        // a parada termina no quadro zero do andar: emenda sem mistura
        const emenda = k.fimTrava && qual === 'andar'; if (!novo.p || emenda) for (const a of novo.l) { a.reset(); a.play(); }
        if (emenda) for (const m of Object.values(MOV)) m.p = m === novo ? 1 : 0; if (!k.qual) novo.p = 1; k.qual = qual;
      }
      k.fimTrava = 0; let soma = 0; for (const m of Object.values(MOV)) { m.p = Math.min(1, Math.max(0, m.p + (m === novo ? dt : -dt) / CORPO.troca)); soma += m.p; }
      for (const m of Object.values(MOV)) for (const a of m.l) if (m.p) a.setEffectiveWeight(m.p / (soma || 1)); else if (a.isRunning() || a.weight) { a.setEffectiveWeight(0); a.stop(); }
      const tam = k.tam || 1, va = k.vel / (CORPO.anda * tam); MOV.andar.l[0].timeScale = MOV['farejar-andando'].l[0].timeScale = va; MOV.correr.l[0].timeScale = k.vel / (CORPO.corre * tam); // corpo maior, passada maior: o pé não patina
      // a parada segue o relógio da regra: corpo e visão nunca se separam
      if (k.est === 'trava') { const a = novo.l[0]; a.timeScale = 0; a.time = Math.min(k.tt, a.getClip().duration - .001); }
      mx.update(dt);
      // a pose de luta entra por cima do movimento, osso por osso (só enquanto o arquivo não tiver o clipe com esse nome)
      o.rotation.y = k.ang; if (k.pose !== poseQual) { poseQual = k.pose; poseT = 0; } else poseT += dt;
      const alvo = k.pose && !clipes[k.pose] && POSES[k.pose] ? POSES[k.pose](k.av || 0, poseT, k) : VAZIA, r = 1 - Math.exp(-dt * (alvo.ritmo || RITMO[k.pose] || 7)), tranco = Math.min(1, k.pisca || 0) * (k.apagado ? 0 : 1); let mexe = 0;
      for (const n of ORDEM) { const a = agora[n], t = alvo[n]; for (let i = 0; i < 3; i++) { a[i] += ((t ? t[i] : 0) - a[i]) * r; mexe += Math.abs(a[i]); } }
      let baixa = 0; const olho = k.vigia || 0; if (mexe > .004 || tranco > .01 || Math.abs(olho) > .01) { mexida = true; b.getWorldQuaternion(qb); qbi.copy(qb).invert();
        for (const n of ORDEM) { const os = OSSO[n]; if (!os) continue; salvo[n].copy(os.quaternion); const a = agora[n], l = LEVAR[n], x = a[0] + (l ? l[0] * tranco : 0), torto = n[1] === '_' ? 1 : k.lance_ || 1, y = a[1] + (l ? l[1] * tranco * torto : 0) + (n === 'Head' ? .6 * olho : n === 'NeckTwist01' ? .4 * olho : 0), z = a[2] + (l ? l[2] * tranco * torto : 0); if (Math.abs(x) + Math.abs(y) + Math.abs(z) < 1e-4) continue;
          os.parent.getWorldQuaternion(qp); qd.setFromEuler(eu.set(x, y, z, 'YXZ')); os.quaternion.premultiply(qt.copy(qp).invert().multiply(qb).multiply(qd).multiply(qbi).multiply(qp)); }
        baixa = 9; for (const n in PES) baixa = Math.min(baixa, (PES[n].getWorldPosition(p).y - o.position.y) / o.scale.y + desce - APOIO[n]); }
      voa += ((alvo.voa || 0) - voa) * (alvo.voa ? r : 1 - Math.exp(-dt * 12)); desce = Math.min(.9, Math.max(0, baixa - voa)); k.desce = desce; vira.position.y = -desce; // sobe junto com a pose e cai logo: no pouso o pé chega antes de o corpo endireitar
      // o lampião fica pendurado reto, e o facho sai dele pra onde a cabeça olha
      o.rotation.y = k.ang; mao.updateWorldMatrix(true, false); mao.getWorldQuaternion(q); lamp.quaternion.copy(q.invert()).multiply(q2.setFromAxisAngle(eixo, k.ang)); lamp.updateWorldMatrix(false, false); p.copy(LUZ).applyMatrix4(lamp.matrixWorld); k.luz.copy(o.worldToLocal(p)); facho.position.copy(k.luz); facho.rotation.y = k.cabeca || 0;
    };
    cena.add(o); return k;
  };
  if (corpos) return corpos.map(fazModelo);

  // ---------- boneco antigo, de reserva ----------
  const faz = () => {
    const o = new T.Group(), b = new T.Group(); o.add(b);
    const me = (g, m, p, x = 0, y = 0, z = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; p.add(q); return q; };
    me(gCapa, mCapa, b);
    const pernas = [-1, 1].map((s) => { const c = new T.Group(); c.position.set(s * .13, .8, 0); b.add(c); me(new T.CylinderGeometry(.09, .075, .42, 8), mPreto, c, 0, -.2); const j = new T.Group(); j.position.y = -.4; c.add(j); me(new T.CylinderGeometry(.07, .055, .4, 8), mPreto, j, 0, -.2); me(new T.BoxGeometry(.13, .08, .27), mPreto, j, 0, -.37, .06); return [c, j]; });
    const cab = new T.Group(); cab.position.set(0, 1.78, .05); b.add(cab); me(new T.SphereGeometry(.19, 14, 12), mPreto, cab, 0, 0, -.05); me(gMasc, mRuivo, cab, 0, .02, .12); for (const s of [-1, 1]) { const e = me(gOre, mRuivo, cab, s * .13, .15, .02); e.scale.x = s; const i = me(gOre, mOsso, cab, s * .137, .175, .055); i.scale.set(s * .6, .72, .5); }
    const foc = me(new T.CylinderGeometry(.045, .1, .34, 10), mRuivo, cab, 0, -.13, .32); foc.rotation.x = Math.PI / 2 + .22; me(new T.CylinderGeometry(.048, .062, .1, 10), mBreu, cab, 0, -.155, .45).rotation.x = Math.PI / 2 + .22; const pap = me(new T.SphereGeometry(.1, 12, 8), mOsso, cab, 0, -.27, .17); pap.scale.set(.95, .9, .6);
    // olho fundo, orelha enorme e focinho: é o que você lê de longe
    for (const s of [-1, 1]) { const e = me(new T.SphereGeometry(.043, 12, 8), mBreu, cab, s * .078, .045, .2); e.scale.set(1, .8, .45); } const fo = me(new T.SphereGeometry(.05, 12, 8), mBreu, cab, 0, -.155, .51); fo.scale.set(1, .8, .7);
    // braço do lampião na frente do corpo, e o outro solto
    const bra = new T.Group(); bra.position.set(.32, 1.42, 0); b.add(bra); me(new T.CylinderGeometry(.075, .055, .62, 8), mCapa, bra, 0, -.1, .27).rotation.x = 1.25;
    const outro = new T.Group(); outro.position.set(-.33, 1.42, 0); b.add(outro); me(new T.CylinderGeometry(.075, .05, .66, 8), mCapa, outro, 0, -.32, 0); me(new T.SphereGeometry(.055, 8, 8), mPreto, outro, 0, -.67, 0);
    me(new T.CylinderGeometry(.09, .09, .03, 12), mCobre, bra, 0, -.33, .56); me(new T.CylinderGeometry(.09, .1, .03, 12), mCobre, bra, 0, -.53, .56);
    const vidro = me(new T.CylinderGeometry(.065, .065, .17, 10), new T.MeshBasicMaterial({ color: 0xfff1c4 }), bra, 0, -.43, .56); vidro.castShadow = false;
    const halo = fazHalo(); halo.position.set(0, -.43, .6); halo.scale.setScalar(1.1); bra.add(halo);
    const facho = fazFacho(); facho.rotation.order = 'YXZ'; facho.position.set(.32, .99, .62); facho.rotation.x = .11; b.add(facho);
    const vin = fazCipo(); o.add(vin);
    for (const g of [b, cab, bra, outro, ...pernas.flat()]) junta(g);
    const k = { o, b, pernas, cab, bra, outro, vidro, halo, facho, vin, fase: 0, ang: 0, vel: 0, luz: V(.32, 1.1, .25), naPassada: () => true };
    k.mexe = (dt, t, i) => {
      k.fase += k.vel * dt * 2.5; const an = k.an = mix(k.an || 0, Math.min(1, k.vel / 1.3), Math.min(1, dt * 8)), co = k.vel > 2.6 ? .8 : .44;
      pernas.forEach(([c, q], n) => { const f = k.fase + n * Math.PI; c.rotation.x = -Math.sin(f) * co * an; q.rotation.x = Math.max(0, Math.cos(f)) * co * 1.5 * an; }); outro.rotation.x = Math.sin(k.fase) * co * an * .8;
      const m = Math.min(1, dt * 5); k.dobra = mix(k.dobra || 0, k.est === 'corre' ? .24 : k.abaixa ? .52 : 0, m); b.rotation.x = k.dobra; bra.rotation.x = -k.dobra; b.position.y = Math.abs(Math.sin(k.fase)) * .04 * an - (k.abaixa ? .06 : 0);
      cab.rotation.x = (k.abaixa ? Math.sin(t * 15) * .06 - .3 : k.est === 'corre' ? -.2 : 0); cab.rotation.z = k.est === 'olha' ? Math.sin(t * .7 + i) * .16 : k.abaixa ? Math.sin(t * 1.7) * .22 : 0; cab.rotation.y = facho.rotation.y = k.cabeca || 0; o.rotation.y = k.ang;
    };
    cena.add(o); return k;
  };
  return Array.from({ length: quantos }, faz);
}
