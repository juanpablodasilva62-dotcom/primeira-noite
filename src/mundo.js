// O lugar: relevo, estrada, aldeia, mata e céu.
import * as T from '../lib/three.js';
import { mergeGeometries } from '../lib/three.js';
import { rnd, entre, um } from './pintura.js';
import { copada, embaubeira, araucaria, arbusto, roseta, florHeliconia, criarTroca, tubo } from './mata.js';
import { pecas, variosLampioes, lampiao, LAMPIAO } from './lampiao.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
// neblina que acende quando você olha na direção do sol (só nos materiais iluminados)
T.ShaderChunk.fog_fragment = T.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', `
  vec3 corNevoa = fogColor;
  #ifdef SOLNEVOA
    corNevoa += directionalLights[0].color * (pow(max(dot(normalize(-vViewPosition), directionalLights[0].direction), 0.), 8.) * .16 + pow(max(dot(normalize(-vViewPosition), directionalLights[0].direction), 0.), 2.) * .03);
  #endif
  gl_FragColor.rgb = mix(gl_FragColor.rgb, corNevoa, fogFactor);`);
// terra cinza: até 10 manchas (x, z, raio, força). Vale pro chão e pra toda folha que passa pelo vento
export const CINZA = { value: Array.from({ length: 10 }, () => new T.Vector4(0, 0, 0, 0)) };
// quantas manchas existem: com zero, a conta nem roda (o tablet agradece)
export const QUANTAS = { value: 0 };
const cinzaGL = 'uniform vec4 uCinza[10]; uniform int uQuantas; float cinzaEm(vec2 p){ float c = 0.; for (int i = 0; i < uQuantas; i++) c = max(c, uCinza[i].w * (1. - smoothstep(uCinza[i].z * .72, uCinza[i].z, distance(p, uCinza[i].xy)))); return c; }\n';
export const ALDEIA = { x: -24, z: 4 };
export const curva = (z) => 5 * Math.sin(z * .021) + 2 * Math.sin(z * .053);
const suave = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
export const altura = (x, z) => {
  const longe = suave(5, 26, Math.abs(x - curva(z))) * suave(18, 34, Math.hypot(x - ALDEIA.x, z - ALDEIA.z));
  // ladeiras: a estrada sobe e desce depois que sai da aldeia
  const lad = suave(26, 52, -z) * (1.75 * Math.sin((z + 26) * .072) + .5 * Math.sin(z * .031));
  return lad + longe * (1.5 + 1.7 * Math.sin(x * .06 + 1) * Math.cos(z * .05) + .5 * Math.sin(x * .17 + z * .13)) + .12 * Math.sin(x * .3) * Math.cos(z * .27);
};
// Trilhas que saem da estrada até cada peça
export const TRILHAS = [
  [[curva(-34), -34], [10, -37], [18, -43], [29, -44]],
  [[curva(-66), -66], [-12, -67], [-20, -74], [-31, -73]],
];
export const LUGAR = { mica: V(30.6, 0, -44.6), pavio: V(-32.5, 0, -73), espelho: V(curva(-117) + 5.6, 0, -117), fogueira: V(curva(-150) + .5, 0, -150) };
const CASAS = [66, 128, 190, 250, 312].map((g) => { const a = g * Math.PI / 180; return { x: ALDEIA.x + 16.5 * Math.cos(a), z: ALDEIA.z + 16.5 * Math.sin(a), a }; });
export const LAR = CASAS[4];
// o terreiro velho: a clareira redonda de terra batida na estrada, antes da vila, com uma roda de pedra em volta. É onde o Acendedor te espera
export const TERREIRO = { x: -1, z: -21, r: 10.3 };

export const distTrilha = (x, z) => {
  let m = 99;
  for (const t of TRILHAS) for (let i = 1; i < t.length; i++) {
    const [ax, az] = t[i - 1], [bx, bz] = t[i], dx = bx - ax, dz = bz - az, k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    m = Math.min(m, Math.hypot(x - ax - k * dx, z - az - k * dz));
  }
  return m;
};

export function criarMundo(cena, tx) {
  const solidos = [], relogio = { value: 0 };
  const L = (o) => { const m = new T.MeshLambertMaterial(o); m.defines = { ...m.defines, SOLNEVOA: '' }; return m; }, R = (n, k, o = {}) => L({ map: tx[n], normalMap: tx[n + 'N'], normalScale: new T.Vector2(k, k), ...o });
  const mat = {
    casca: R('casca', 1.2), cascaB: R('cascaB', 1.2), madeira: R('madeira', 1), palha: R('palha', 1.3, { side: T.DoubleSide }), parede: R('parede', .9), tabua: R('tabua', 1), mesa: R('madeira', .7, { color: 0xd8b48c }), carvao: R('casca', 1.2, { color: 0x4a403a }),
    trama: R('trama', 1), pedra: R('pedra', 1.2), barro: L({ map: tx.barro }), borracha: L({ color: 0x1c1917 }), breu: L({ color: 0x0e0a08 }),
    cer: new T.MeshStandardMaterial({ map: tx.ceramica, normalMap: tx.ceramicaN, roughness: .5 }), ouro: new T.MeshStandardMaterial({ color: 0xa8752c, metalness: .9, roughness: .42 }),
    mica: new T.MeshBasicMaterial({ map: tx.mica, color: 0xffffff }),
  };
  const vento = (m, forca) => {
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = relogio;
      s.uniforms.uCinza = CINZA; s.uniforms.uQuantas = QUANTAS;
      s.vertexShader = 'uniform float uT; varying float vCz;\n' + cinzaGL + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        float fase = instanceMatrix[3].x * .4 + instanceMatrix[3].z * .3;
        #else
        float fase = 0.;
        #endif
        { vec4 pc = vec4(position, 1.);
        #ifdef USE_INSTANCING
        pc = instanceMatrix * pc;
        #endif
        vCz = cinzaEm((modelMatrix * pc).xz); }
        transformed.x += sin(uT * 1.3 + fase + position.y * .5) * ${forca.toFixed(3)} * position.y;
        transformed.z += cos(uT * 1.05 + fase) * ${(forca * .7).toFixed(3)} * position.y;`);
      // luz do sol atravessando a folha
      s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', `#include <aomap_fragment>
        { float cl = max(dot(normalize(-vViewPosition), directionalLights[0].direction), 0.); reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.15, 1.1, .5) * directionalLights[0].color * (cl * cl * cl * .24 + .02); }`);
      s.fragmentShader = 'varying float vCz;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { float lc = dot(diffuseColor.rgb, vec3(.3, .55, .15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lc * 1.1 + .03) * vec3(.95, 1., 1.05), vCz); }');
      // folha não tem avesso escuro
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : - 1\.0/, '1.0'));
    };
    return m;
  };
  const cartao = (map, f, vc) => vento(L({ map, alphaTest: .4, side: T.DoubleSide, vertexColors: !!vc, color: new T.Color(1.5, 1.32, 1.05) }), f);
  const ramo = (n, f, vc = 1, cor = [1.12, 1.16, 1.12]) => { const m = vento(L({ map: tx[n], normalMap: tx[n + 'N'], normalScale: new T.Vector2(.8, .8), alphaTest: .42, alphaToCoverage: true, side: T.DoubleSide, vertexColors: !!vc, color: new T.Color(...cor) }), f); m.userData.ramo = true; return m; };

  let contato;
  // chão: uma malha só. O mapa pintado (visto de cima) diz onde é terra batida.
  { const N = 2048, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), px = (x) => (x + 150) / 300 * N, pz = (z) => (z + 215) / 300 * N, e = N / 300;
    g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'lighten'; g.lineCap = g.lineJoin = 'round';
    const risco = (pts, larg, canal = 'r') => { for (let k = 1; k <= 10; k++) { const v = Math.round(k * 25.5); g.strokeStyle = canal === 'r' ? `rgb(${v},0,0)` : `rgb(0,${v},0)`; g.lineWidth = larg * e * (1.4 - .065 * k); g.beginPath(); pts.forEach(([x, z], i) => i ? g.lineTo(px(x), pz(z)) : g.moveTo(px(x), pz(z))); g.stroke(); } };
    const est = []; for (let z = 60; z > -200; z -= 2) est.push([curva(z), z]); risco(est, 9.4);
    for (const l of [-1.15, 1.15]) risco(est.map(([x, z]) => [x + l, z]), .55, 'g');
    for (const t of TRILHAS) risco(new T.CatmullRomCurve3(t.map(([x, z]) => V(x, 0, z))).getPoints(40).map((v) => [v.x, v.z]), 2.1);
    risco([[ALDEIA.x + 8, ALDEIA.z], [curva(1), 1.5]], 6.4); risco([[ALDEIA.x, ALDEIA.z], [ALDEIA.x + .01, ALDEIA.z]], 30); risco([[TERREIRO.x, TERREIRO.z], [TERREIRO.x + .01, TERREIRO.z]], TERREIRO.r * 2 - 1);
    const mapa = new T.CanvasTexture(c); mapa.anisotropy = 4;
    contato = () => { for (const [x, z, q] of [...solidos.map((s) => [s[0], s[1], Math.min(s[2], 1.6) * 2.5 + .35]), ...casas.map((k) => [k.x, k.z, 9.4])]) { const R = q * e, gr = g.createRadialGradient(px(x), pz(z), R * (q > 8 ? .74 : .12), px(x), pz(z), R); gr.addColorStop(0, 'rgb(0,0,235)'); gr.addColorStop(1, 'rgb(0,0,0)'); g.fillStyle = gr; g.fillRect(px(x) - R, pz(z) - R, R * 2, R * 2); } mapa.needsUpdate = true; };
    const p2 = new T.PlaneGeometry(300, 300, 170, 170); p2.rotateX(-Math.PI / 2); p2.translate(0, 0, -65); const p = p2.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, altura(p.getX(i), p.getZ(i))); p2.computeVertexNormals();
    const m = R('mata', 1);
    m.onBeforeCompile = (h) => { h.uniforms.uCinza = CINZA; h.uniforms.uQuantas = QUANTAS; h.uniforms.uMapa = { value: mapa }; h.uniforms.uTerra = { value: tx.terraCheia }; h.uniforms.uTerraN = { value: tx.terraCheiaN };
      h.vertexShader = 'varying vec3 vMundo;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMundo = position;');
      h.fragmentShader = cinzaGL + 'varying vec3 vMundo; uniform sampler2D uMapa, uTerra, uTerraN;\n' + h.fragmentShader.replace('#include <map_fragment>', `
        vec2 q = vMundo.xz; vec4 mk = texture2D(uMapa, vec2((q.x + 150.) / 300., 1. - (q.y + 215.) / 300.));
        vec3 A = texture2D(map, vMapUv).rgb, A2 = texture2D(map, vMapUv * .31 + .37).rgb; A = mix(A, A2, .35) * 1.9;
        mat2 gira = mat2(.8, .6, -.6, .8);
        vec3 B = mix(texture2D(uTerra, q * .42).rgb, texture2D(uTerra, gira * q * .09).rgb, .5) * (.72 + .55 * texture2D(uTerra, q * .021).r / .6);
        B *= vec3(1.28, 1.02, .86) * (1. - mk.g * .2); float gr = (A.g - .22) * 1.1 + (texture2D(uTerra, gira * q * .3).r - .4) * .5;
        float t = smoothstep(.38, .62, mk.r + gr * .55 * (1. - smoothstep(.75, .98, mk.r)));
        float borda = t * (1. - t) * 4.; diffuseColor.rgb *= mix(A, B, t) * (1. - borda * .16) * (1. - mk.b * .55); { float cz = cinzaEm(q); float lc = dot(diffuseColor.rgb, vec3(.3, .55, .15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lc * .9 + .16) * vec3(.94, 1., 1.06), cz); }`).replace('#include <aomap_fragment>', `#include <aomap_fragment>
        { vec3 V_ = normalize(vViewPosition), H_ = normalize(V_ + directionalLights[0].direction); float ra = pow(1. - max(dot(normal, V_), 0.), 4.); reflectedLight.directDiffuse += reflectedLight.directDiffuse * (pow(max(dot(normal, H_), 0.), 22.) * 2.2 * ra + ra * max(dot(-V_, directionalLights[0].direction), 0.) * .5) * mix(.35, 1., t); }`).replace('#include <normal_fragment_maps>', T.ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv ).xyz', 'mix(texture2D(normalMap, vNormalMapUv).xyz, texture2D(uTerraN, vMundo.xz * .42).xyz, t)')); };
    const n = new T.Mesh(p2, m); n.receiveShadow = true; cena.add(n);
    const r = new T.RingGeometry(0, 3.6, 48, 6); r.rotateX(-Math.PI / 2); r.translate(ALDEIA.x, 0, ALDEIA.z); const b = r.attributes.position; for (let i = 0; i < b.count; i++) b.setY(i, altura(b.getX(i), b.getZ(i)) + .06);
    const o = new T.Mesh(r, R('piso', 1)); o.receiveShadow = true; cena.add(o); }

  // junta as peças paradas que usam o mesmo material numa peça só (deixa o jogo leve no tablet)
  const juntar = (raiz, fora = new Set()) => {
    raiz.updateMatrixWorld(true); const inv = raiz.matrixWorld.clone().invert(), lotes = new Map(), m4 = new T.Matrix4();
    const anda = (o) => { if (fora.has(o)) return; if (o.isMesh && !o.isInstancedMesh && !Object.hasOwn(o.material, 'onBeforeCompile') && o.geometry.attributes.uv && o.geometry.attributes.normal) { const k = o.material.uuid + o.castShadow; if (!lotes.has(k)) lotes.set(k, []); lotes.get(k).push(o); } for (const c of [...o.children]) anda(c); };
    anda(raiz);
    for (const l of lotes.values()) { if (l.length < 2) continue; const gs = l.map((o) => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n); return g.applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld)); }); const m = new T.Mesh(mergeGeometries(gs), l[0].material); m.castShadow = l[0].castShadow; m.receiveShadow = true; for (const o of l) o.removeFromParent(); raiz.add(m); }
  };
  const poe = (geo, m, pai, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };
  const janelas = [], serras = [];
  // vara(): uma peça reta entre dois pontos (corda, perna de móvel, ripa). uv(): quantas vezes a pintura repete na peça. deCima(): pintura posta de cima, pro veio correr reto num tampo
  const vara = (pai, m, a, b, r0 = .02, r1 = r0, n = 6) => { const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), o = poe(new T.CylinderGeometry(r1, r0, d.length(), n), m, pai, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
  const uv = (g, su, sv = su) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * su, u.getY(i) * sv); return g; };
  const deCima = (g, k) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * k, p.getZ(i) * k); return g; };
  // casa grande: parede de terra, esteios, telhado curvo de palha com saia de telha
  const perfil = (p, n = 40) => new T.LatheGeometry(p.map(([r, y]) => new T.Vector2(r, y)), n);
  const gPal = perfil([[6.35, 2.75], [5.4, 3.25], [4.3, 4.05], [3.2, 5.1], [2.45, 5.98]]);
  // lanternim: anel de mica no alto, que deixa a fumaça sair e a luz entrar
  const gLan = new T.CylinderGeometry(2.3, 2.3, .72, 30, 1, true), gTopo = perfil([[3.15, 6.62], [2.5, 6.92], [1.7, 7.5], [.95, 8.15], [.42, 8.6], [.1, 9.2]]), gDeck = (() => { const g = new T.CylinderGeometry(7.02, 7.1, .7, 44).translate(0, -.13, 0), u = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < u.count; i++) { if (Math.abs(n.getY(i)) > .5) u.setXY(i, u.getX(i) * 2.2, u.getY(i) * 2.2); else u.setXY(i, u.getX(i) * 6, u.getY(i) * .1); } return g; })() /* a régua do assoalho com um palmo e meio de largura; antes tinha quase 60 cm e o veio borrava */, gPote = perfil([[.12, 0], [.26, .1], [.31, .28], [.24, .46], [.13, .54], [.17, .62]]);
  const pote = (x, y, z, e, m) => poe(gPote, m || mat.cer, cena, x, y, z).scale.setScalar(e);
  const gTel = perfil([[7.15, 2.42], [6.7, 2.62], [6.2, 2.9]]), gFor = perfil([[7.05, 2.38], [5, 2.95]]);
  const gPar = new T.CylinderGeometry(4.75, 4.95, 3.3, 44, 1, true, .18, Math.PI * 2 - .36), gVerga = new T.CylinderGeometry(4.75, 4.79, .72, 6, 1, true, -.18, .36);
  { const u = gVerga.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * .06, .78 + u.getY(i) * .22); const l = gLan.attributes.uv; for (let i = 0; i < l.count; i++) l.setX(i, l.getX(i) * 9); }
  const gRede = (() => { const g = new T.PlaneGeometry(2.7, 1.15, 16, 6), p = g.attributes.position; g.rotateX(-Math.PI / 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 1.35, z = p.getZ(i), a = 1 - .75 * Math.pow(Math.abs(x), 3); p.setXYZ(i, x * 1.35, .75 * x * x - .75 + (z * z) * .7 * (1 - x * x), z * a); } g.computeVertexNormals(); return g; })();
  const mFranja = L({ map: tx.franja, alphaTest: .4, side: T.DoubleSide }), gFranja = (r) => { const g = new T.CylinderGeometry(r, r + .16, .5, 48, 1, true), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * Math.round(r * 2.4)); return g.translate(0, -.2, 0); };
  const casas = [], mDentro = R('parede', .9, { side: T.BackSide, color: 0xffe9cc, emissive: 0xff9448, emissiveMap: tx.parede, emissiveIntensity: 0 }), mRede = L({ map: tx.rede, side: T.DoubleSide }), mEsteira = L({ map: tx.trama }), mCesto = L({ map: tx.trama, color: 0xffe0b0 });
  const mCorda = R('corda', 1), mErva = L({ map: tx.palha, color: 0xb9d27c, emissive: 0x1c2410 }), mPalhaClara = L({ map: tx.palha, color: 0xffe2a8, emissive: 0x2a1c0c });
  const gMaco = uv(perfil([[0, -.47], [.03, -.45], [.085, -.36], [.1, -.24], [.07, -.1], [.03, -.03], [.022, 0], [.03, .03], [0, .04]], 8), .15, .5); // um maço de erva pendurado pelo pé: amarrado em cima, aberto embaixo
  // os móveis (ideia da IA, sem o sim do Juan): mesa baixa de tampo inteiro com aro de cobre embutido, banco trançado de cintura fina, cesto com tampa, baú trançado
  const gTampo = deCima(perfil([[0, .575], [.56, .59], [.635, .612], [.65, .64], [.635, .67], [0, .67]], 30), 1.05), gBanco = uv(perfil([[0, .23], [.235, .23], [.262, .255], [.25, .3], [.19, .365], [.245, .43], [.268, .462], [.258, .49], [0, .49]], 18), 1.5, .5);
  const gCesto = uv(perfil([[0, 0], [.118, 0], [.15, .08], [.168, .19], [.162, .232], [.15, .24]], 12), 1, .4), gTampa = uv(perfil([[.172, .228], [.168, .258], [.1, .305], [.04, .325], [.032, .352], [0, .362]], 12), 1, .3);
  const gBau = uv(perfil([[0, 0], [.39, 0], [.43, .07], [.44, .3], [.42, .36]], 22), 2, .5), gBauT = uv(perfil([[.455, .35], [.44, .4], [.3, .47], [0, .5]], 22), 2, .4);
  const mMicaDentro = mat.mica.clone(); mMicaDentro.side = T.BackSide; mMicaDentro.color = mat.mica.color;
  // os lampiões da vila (lampiao.js). O de código se junta com as outras peças; o do Meshy vai pra uma lista e sai desenhado de uma vez. x, y, z: onde o cordão prende
  const detalhados = [], deCodigo = (pai, x, y, z, e, mi) => { const p = pecas(); poe(p.tampa, mat.ouro, pai, x, y, z).scale.setScalar(e); poe(p.barro, mat.cer, pai, x, y, z).scale.setScalar(e); const v = poe(p.vidro, mi, pai, x, y, z); v.scale.setScalar(e); v.castShadow = false; };
  const deMeshy = (pai, x, y, z, e, mi) => { const v = poe(pecas().vidro, mi, pai, x, y, z); v.scale.setScalar(e); v.castShadow = false; pai.updateWorldMatrix(true, false); const q = new T.Quaternion(), s = V(0, 0, 0), o = V(0, 0, 0); pai.matrixWorld.decompose(o, q, s); detalhados.push(new T.Matrix4().compose(pai.localToWorld(V(x, y, z)), q, V(e, e, e))); };
  // dentro da casa: esteios, redes, esteiras, prateleira, potes e uma luz no meio
  const mobiliar = (f, k, mi) => {
    for (const [x, z] of [[-2.1, -1.9], [2.1, -1.9], [-2.1, 1.7], [2.1, 1.7]]) { poe(new T.CylinderGeometry(.11, .14, 5, 9), mat.madeira, f, x, 2.6, z); for (const y of [1.1, 2.6]) poe(new T.CylinderGeometry(.15, .15, .08, 10), mat.ouro, f, x, y, z); }
    for (const z of [-1.9, 1.7]) poe(new T.BoxGeometry(4.6, .16, .16), mat.madeira, f, 0, 3.05, z);
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .22, v = poe(new T.CylinderGeometry(.055, .08, 4.1, 6), mat.madeira, f, Math.cos(a) * 3.7, 4.38, Math.sin(a) * 3.7); v.castShadow = false; v.rotation.order = 'YXZ'; v.rotation.set(0, -a, .84); }
    for (const s of [-1, 1]) { const r = poe(gRede, mRede, f, s * 2.55, 1.55, -.1); r.rotation.y = Math.PI / 2; for (const e of [-1, 1]) { const g = [s * 2.18, 1.9, -.1 + e * 1.74]; for (let i = -2; i <= 2; i++) vara(f, mCorda, [s * 2.55 + i * .068, 1.55 + Math.abs(i) * .012, -.1 + e * 1.35], g, .007, .007, 4).castShadow = false; const a = poe(new T.TorusGeometry(.045, .012, 5, 12), mat.ouro, f, ...g); a.rotation.y = Math.PI / 2; } }
    const est = poe(uv(new T.CircleGeometry(1.45, 32), 2), mEsteira, f, 0, .235, .1); est.rotation.x = -Math.PI / 2; const borda = poe(new T.TorusGeometry(1.45, .035, 6, 40), mat.ouro, f, 0, .235, .1); borda.rotation.x = Math.PI / 2;
    poe(gTampo, mat.mesa, f, 0, 0, .1); { const a = poe(new T.TorusGeometry(.5, .009, 4, 30), mat.ouro, f, 0, .669, .1); a.rotation.x = Math.PI / 2; a.castShadow = false; }
    for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .5; vara(f, mat.madeira, [Math.cos(a) * .47, .23, .1 + Math.sin(a) * .47], [Math.cos(a) * .24, .585, .1 + Math.sin(a) * .24], .04, .055, 7); } { const t = poe(new T.TorusGeometry(.3, .02, 5, 20), mat.madeira, f, 0, .43, .1); t.rotation.x = Math.PI / 2; }
    poe(gPote, mat.cer, f, .12, .67, .02).scale.setScalar(.45); poe(new T.SphereGeometry(.17, 14, 8, 0, 6.3, 1.57, 1.57), mat.barro, f, -.25, .84, .2);
    for (const [a, r] of [[.4, 1.15], [2.2, 1.15], [4, 1.15]]) { const x = Math.cos(a) * r, z = .1 + Math.sin(a) * r; poe(gBanco, mCesto, f, x, 0, z); const c = poe(new T.TorusGeometry(.193, .012, 5, 22), mat.ouro, f, x, .365, z); c.rotation.x = Math.PI / 2; const b = poe(new T.TorusGeometry(.262, .016, 5, 24), mat.madeira, f, x, .476, z); b.rotation.x = Math.PI / 2; }
    // prateleira no fundo
    for (const y of [.75, 1.35, 1.95]) { const p = poe(new T.BoxGeometry(2.9, .07, .42), mat.madeira, f, 0, y, -4.05); p.castShadow = false; for (let i = 0; i < 6; i++) { if (k === 5 && y === 1.35 && (i === 2 || i === 3)) continue; /* lugar do rádio */ const x = -1.2 + i * .48, q = (i * 7 + k * 3 + y * 20 | 0) % 4; if (q === 0) poe(gPote, mat.cer, f, x, y + .035, -4.05).scale.setScalar(.5); else if (q === 1) poe(gPote, mat.barro, f, x, y + .035, -4.05).scale.setScalar(.62); else if (q === 2) { poe(gCesto, mCesto, f, x, y + .035, -4.05); poe(gTampa, mCesto, f, x, y + .035, -4.05); } } }
    for (const x of [-1.42, 1.42]) poe(new T.BoxGeometry(.08, 2, .4), mat.madeira, f, x, 1.2, -4.05);
    for (const [x, z, e] of [[-3.3, 2.4, 1.15], [-3.75, 1.75, .8], [3.5, 2.2, 1]]) poe(gPote, e < 1 ? mat.barro : mat.cer, f, x, .22, z).scale.setScalar(e);
    // (ideia da IA, sem o sim do Juan) o que faz a casa parecer morada. Tudo fica onde o corpo não chega (atrás das redes, no fundo, acima da cabeça), então nada disto muda por onde se anda.
    // debaixo da prateleira: cesto grande de tampa, pano dobrado e um pote
    { poe(gCesto, mCesto, f, -.85, .225, -3.98).scale.setScalar(1.3); poe(gTampa, mCesto, f, -.85, .225, -3.98).scale.setScalar(1.3); for (let i = 0; i < 3; i++) poe(uv(new T.BoxGeometry(.52 - i * .03, .065, .34), .5, .5), mRede, f, .15, .26 + i * .066, -3.98).rotation.y = (i - 1) * .06; poe(gPote, mat.barro, f, .95, .225, -3.98).scale.setScalar(.72); }
    // a talha: pote grande d'água num pé de três pernas, com tampa de madeira e a cuia de cobre emborcada em cima
    { const x = -2.62, z = -2.86; poe(gPote, mat.cer, f, x, .42, z).scale.setScalar(1.45); const a = poe(new T.TorusGeometry(.4, .028, 6, 20), mat.madeira, f, x, .62, z); a.rotation.x = Math.PI / 2;
      for (let i = 0; i < 3; i++) { const t = i / 3 * 6.283 + .9; vara(f, mat.madeira, [x + Math.cos(t) * .5, .23, z + Math.sin(t) * .5], [x + Math.cos(t) * .39, .66, z + Math.sin(t) * .39], .03, .036, 6); }
      poe(new T.CylinderGeometry(.27, .27, .035, 16), mat.mesa, f, x, 1.335, z); poe(new T.SphereGeometry(.095, 12, 6, 0, 6.3, 0, 1.57), mat.ouro, f, x + .05, 1.35, z + .03); }
    // o baú trançado, com cinta de cobre, e duas esteiras de dormir enroladas em pé
    { const x = 2.6, z = -2.9, b = poe(gBau, mCesto, f, x, .225, z), t = poe(gBauT, mCesto, f, x, .225, z); for (const o of [b, t]) { o.scale.set(1.2, 1, .82); o.rotation.y = -.75; } const c = poe(new T.TorusGeometry(.447, .012, 5, 28), mat.ouro, f, x, .58, z); c.rotation.set(Math.PI / 2, 0, .75); c.scale.set(1.2, .82, 1);
      for (const [ex, ez, h, i] of [[3.42, -2.02, 1.3, .1], [3.62, -1.72, 1.12, -.08]]) { vara(f, mEsteira, [ex, .225, ez], [ex + .12, .225 + h, ez + i], .1, .1, 12); for (const k of [.25, .75]) { const a = poe(new T.TorusGeometry(.105, .01, 4, 12), mCorda, f, ex + .12 * k, .225 + h * k, ez + i * k); a.rotation.x = Math.PI / 2; a.castShadow = false; } } }
    // erva e palha secando nas travessas, acima da cabeça: é casa de quem faz remédio
    for (const [x, z, e, v] of [[-1.7, -1.9, 1, 1], [-1.05, -1.9, .8, 0], [-.4, -1.9, 1.1, 1], [.7, -1.9, .9, 1], [1.45, -1.9, 1.05, 0], [-1.3, 1.7, .9, 0], [1.25, 1.7, 1, 1]]) { vara(f, mCorda, [x, 2.97, z], [x, 2.78, z], .006, .006, 4).castShadow = false; const c = poe(gMaco, v ? mErva : mPalhaClara, f, x, 2.79, z); c.scale.setScalar(e); c.rotation.y = x * 3; c.castShadow = false; }
    // nos esteios da frente: uma bolsa de algodão num gancho e um rolo de corda no outro
    { const x = -2.1, z = 1.5; vara(f, mat.ouro, [x, 1.66, 1.62], [x, 1.69, z - .06], .012, .012, 5); const b = poe(uv(new T.SphereGeometry(.17, 12, 8), .5, .5), mRede, f, x, 1.2, z - .02); b.scale.set(1, 1.15, .5); for (const s of [-1, 1]) vara(f, mCorda, [x + s * .12, 1.33, z - .02], [x, 1.68, z - .04], .008, .008, 4).castShadow = false;
      const r = poe(uv(new T.TorusGeometry(.15, .035, 6, 18), 3, 1), mCorda, f, 2.1, 1.42, z - .03); r.scale.set(1, 1.25, 1); vara(f, mat.ouro, [2.1, 1.6, 1.62], [2.1, 1.63, z - .08], .012, .012, 5); }
    poe(new T.CylinderGeometry(.012, .012, 1.55, 5), mat.madeira, f, 0, 4.29, .1); if (k === 5) deMeshy(f, 0, 3.52, .1, 1.9, mi); else deCodigo(f, 0, 3.52, .1, 1.9, mi); // na sua casa você olha de perto: ali vai o lampião detalhado
  };
  // (pedido do Juan) "o mapa tá uma bosta... as casas": eram cinco cópias da mesma casa. (ideia da IA, sem o sim do Juan) agora cada uma tem a cara de quem mora nela.
  // cor da parede, cor da palha e quanto o telhado sobe. Na ordem da roda: o Acauã vigia do alto, a Oleira cobre de telha, a tecelã estende pano, o Ferreiro vive na fumaça, e a sua fica como sempre foi
  const MORADAS = [{ de: 'acaua', parede: 0xfff4e0, palha: 0xffffff, sobe: 1 }, { de: 'oleira', parede: 0xf0a87c, palha: 0xe8784a, sobe: .97 }, { de: 'tecela', parede: 0xffd584, palha: 0xffe2a0, sobe: 1.2 }, { de: 'ferreiro', parede: 0xd6b4a0, palha: 0x8f8580, sobe: 1.08 }, { de: 'sua', sobe: 1 }];
  const EXTRAS = {
    // o posto do vigia: um assoalho com peitoril em cima do lanternim, um chapéu de palha e a escada deitada no telhado
    acaua(f, c, palha) { poe(uv(new T.CylinderGeometry(2.95, 2.8, .14, 30), 3), mat.tabua, f, 0, 6.8); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; poe(new T.CylinderGeometry(.05, .06, .95, 6), mat.madeira, f, Math.cos(a) * 2.75, 7.3, Math.sin(a) * 2.75); }
      for (const [y, e] of [[7.32, .03], [7.78, .05]]) poe(new T.TorusGeometry(2.75, e, 6, 44), mat.madeira, f, 0, y).rotation.x = Math.PI / 2;
      for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * 6.283; poe(new T.CylinderGeometry(.075, .09, 2.1, 7), mat.madeira, f, Math.cos(a) * 1.7, 7.85, Math.sin(a) * 1.7); } poe(perfil([[2.5, 8.72], [1.9, 9.0], [1.1, 9.6], [.4, 10.2], [.06, 10.6]]), palha, f); poe(gFranja(2.42), mFranja, f, 0, 8.78); poe(perfil([[0, 9.1], [2.4, 8.72]]), mat.madeira, f).castShadow = false; poe(new T.ConeGeometry(.1, .7, 8), mat.ouro, f, 0, 10.85);
      // o patamar: onde a escada encosta e onde ele fica pra falar com quem tá no terreiro. Antes ele ficava em pé na palha
      poe(uv(new T.BoxGeometry(3.7, .1, 1.5), 2), mat.tabua, f, .35, 3.03, 5.65); for (const x of [-1.3, .35, 2.0]) { poe(new T.CylinderGeometry(.05, .06, .62, 6), mat.madeira, f, x, 2.72, 6.3); poe(new T.CylinderGeometry(.04, .05, .9, 6), mat.madeira, f, x, 3.53, 6.32); }
      vara(f, mat.madeira, [-1.3, 3.96, 6.32], [2.0, 3.96, 6.32], .035, .035, 6); vara(f, mat.madeira, [2.15, 3.1, 6.32], [2.15, 3.1, 4.95], .04, .04, 6);
      const e = [[-1.75, 2.55, 6.7], [-1.75, 3.45, 5.15], [-1.75, 4.5, 3.75], [-1.6, 5.95, 2.6], [-1.3, 6.85, 2.45]]; for (const s of [0, .55]) for (let i = 1; i < e.length; i++) vara(f, mat.madeira, [e[i - 1][0] + s, e[i - 1][1] + .1, e[i - 1][2]], [e[i][0] + s, e[i][1] + .1, e[i][2]], .045, .045, 6); for (let i = 1; i < e.length; i++) for (const k of [.15, .5, .85]) { const q = [0, 1, 2].map((n) => e[i - 1][n] + (e[i][n] - e[i - 1][n]) * k); vara(f, mat.madeira, [q[0], q[1] + .1, q[2]], [q[0] + .55, q[1] + .1, q[2]], .032, .032, 5); } },
    // a casa da Oleira: telha de barro no lugar da palha, e pote de todo tamanho encostado na parede da varanda
    oleira(f) { [[-1.42, 1.5, 0], [-1.6, .95, 1], [-1.75, 1.25, 0], [-1.93, .8, 1], [1.38, 1.15, 1], [1.52, .7, 0], [.38, .75, 1], [-.36, .95, 0]].forEach(([a, e, b]) => poe(gPote, b ? mat.barro : mat.cer, f, Math.sin(a) * 5.36, .22, Math.cos(a) * 5.36).scale.setScalar(e)); },
    // a casa de quem tece: varal de pano tingido no terreiro. Amarelo de casca, vermelho de semente, azul de folha
    tecela(f, c) { { // o tear de pé, encostado na parede da varanda: urdidura de algodão cru esticada entre duas travessas, e embaixo o pano já tecido, nas três cores do varal
        const t = new T.Group(), a = -.835; t.position.set(Math.sin(a) * 5.3, .22, Math.cos(a) * 5.3); t.rotation.set(-.1, a, 0, 'YXZ'); f.add(t);
        for (const x of [-.62, .62]) poe(new T.CylinderGeometry(.045, .055, 2.05, 7), mat.madeira, t, x, 1.02, 0); for (const y of [.2, 1.95]) vara(t, mat.madeira, [-.72, y, .03], [.72, y, .03], .04, .04, 7); vara(t, mat.ouro, [-.6, .78, .05], [.6, .78, .05], .018, .018, 6);
        poe(uv(new T.PlaneGeometry(1.12, 1.17), 6, .5), L({ map: tx.corda, color: 0xf2e6c8, emissive: 0x3a3020, side: T.DoubleSide }), t, 0, 1.365, .03).castShadow = false;
        [[0xe8d9b8, .2, .16], [0xd9a013, .36, .12], [0xb23c26, .48, .1], [0x35598f, .58, .14], [0xe8d9b8, .72, .06]].forEach(([cor, y, h]) => poe(uv(new T.PlaneGeometry(1.12, h), .12, .02), L({ map: tx.parede, color: cor, emissive: cor, emissiveIntensity: .08, side: T.DoubleSide }), t, 0, y + h / 2, .035).castShadow = false);
        for (const [x, cor] of [[-.95, 0xd9a013], [-1.12, 0xb23c26], [.98, 0x35598f]]) poe(uv(new T.SphereGeometry(.11, 10, 7), 2, 1), L({ map: tx.corda, color: cor }), t, x, .1, .12); } // novelos no chão
      const g = new T.Group(); g.position.set(-4.75, 0, 8.7); g.scale.set(1 / 1.12, 1, 1 / .92); f.add(g); const t = -c.a - Math.PI / 2, s = Math.sin(t), k = Math.cos(t);
      for (const x of [-1.75, 0, 1.75]) { poe(new T.CylinderGeometry(.06, .08, 2.3, 7), mat.madeira, g, x, 1.1, 0); const u = -4.75 * 1.12 + x, w = 8.7 * .92; for (const d of [0, .9]) if (x + d < 1.8) solidos.push([c.x + (u + d) * k + w * s, c.z - (u + d) * s + w * k, .3]); } for (const y of [2.2, 1.5]) vara(g, mat.madeira, [-1.9, y, y > 2 ? 0 : .12], [1.9, y, y > 2 ? 0 : .12], .035, .035, 6);
      [[-1.3, .72, 1.55, 0xe2a436], [-.48, .66, 1.25, 0xb23c26], [.42, .7, 1.6, 0x35598f], [1.28, .74, 1.3, 0xe8d9b8]].forEach(([x, l, a, cor], i) => { const p = new T.PlaneGeometry(l, a, 8, 8), q = p.attributes.position; for (let n = 0; n < q.count; n++) { const d = (a / 2 - q.getY(n)) / a; q.setZ(n, Math.sin(q.getX(n) * 13 + i * 2) * .045 * d + .05); } p.computeVertexNormals(); poe(uv(p, .1, .25), L({ map: tx.parede, color: cor, emissive: cor, emissiveIntensity: .1, side: T.DoubleSide }), g, x, 2.2 - a / 2, 0); }); },
  };
  const tinta = (m, c) => { if (!c) return m; const q = m.clone(); q.color.setHex(c); return q; };
  for (const c of CASAS) {
    const mora = MORADAS[CASAS.indexOf(c)], mPar = tinta(mat.parede, mora.parede), mPal = tinta(mat.palha, mora.palha);
    const h = new T.Group(); h.position.set(c.x, altura(c.x, c.z), c.z); h.rotation.y = -c.a - Math.PI / 2; cena.add(h); // +z local aponta pro terreiro
    const f = new T.Group(); f.scale.set(1.12, 1, .92); h.add(f);
    const tt = new T.Group(); tt.scale.y = mora.sobe; tt.position.y = 2.5 * (1 - mora.sobe); f.add(tt); // o telhado inteiro, que cresce a partir da beira
    const vigia = mora.de === 'acaua', mMi = mat.mica, mDe = mDentro, mMd = mMicaDentro;
    poe(gPar, mPar, f, 0, 1.65); poe(gVerga, mPar, f, 0, 2.94); const di = poe(gPar, mDe, f, 0, 1.65); di.scale.set(.975, 1, .975); di.castShadow = false; poe(gVerga, mDe, f, 0, 2.94).scale.set(.975, 1, .975);
    casas.push({ x: c.x, z: c.z, t: -c.a - Math.PI / 2 }); mobiliar(f, casas.length, mMi); poe(gPal, mPal, tt); for (const [q, y] of [[7.02, 2.5], [6.72, 2.72], [6.3, 2.95]]) poe(gFranja(q), mFranja, f, 0, y); poe(gFranja(3.02), mFranja, tt, 0, 6.66); poe(gFor, mat.madeira, f).castShadow = false; poe(gLan, mMi, tt, 0, 6.36).castShadow = false; if (!vigia) poe(gTopo, mPal, tt); poe(gDeck, mat.tabua, f);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; poe(new T.BoxGeometry(.12, .8, .12), mat.madeira, tt, Math.cos(a) * 2.36, 6.36, Math.sin(a) * 2.36).rotation.y = -a; }
    for (const [r, y, e] of [[2.42, 6.03, .03], [2.42, 6.68, .03]]) { const a = poe(new T.TorusGeometry(r, e, 6, 60), mat.ouro, tt, 0, y); a.rotation.x = Math.PI / 2; }
    if (mora.de === 'oleira') poe(gPote, mat.cer, tt, 0, 9.05).scale.setScalar(1.5); else if (!vigia) poe(new T.ConeGeometry(.12, .8, 8), mat.ouro, tt, 0, 9.5);
    if (EXTRAS[mora.de]) EXTRAS[mora.de](f, c, mPal);
    for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * Math.PI * 2; if (Math.abs(Math.sin(a) - 1) < .06) continue; const e = poe(new T.CylinderGeometry(.13, .17, 2.75, 7), mat.madeira, f, Math.cos(a) * 6.25, 1.3, Math.sin(a) * 6.25); { const t = -c.a - Math.PI / 2, lx = Math.cos(a) * 7, lz = Math.sin(a) * 5.75; solidos.push([c.x + lx * Math.cos(t) + lz * Math.sin(t), c.z - lx * Math.sin(t) + lz * Math.cos(t), .16]); } e.rotation.set(Math.sin(a) * -.05, 0, Math.cos(a) * .05); for (const y of [.55, 2.2]) poe(new T.CylinderGeometry(.19, .19, .09, 10), mat.ouro, f, Math.cos(a) * 6.25, y, Math.sin(a) * 6.25); if (i % 3 === 1) deCodigo(f, Math.cos(a) * 5.75, 2.74, Math.sin(a) * 5.75, 1.15, mMi); }
    { const s = Math.sin(-c.a - Math.PI / 2), k = Math.cos(-c.a - Math.PI / 2); [[1.5, 5.15, 1], [1.95, 5.05, .7], [-1.6, 5.1, .85]].forEach(([u, w, e], i) => pote(c.x + u * k + w * s, altura(c.x, c.z) + .2, c.z - u * s + w * k, e, i % 2 ? mat.barro : mat.cer)); }
    // porta e janelas altas de mica
    const furo = (ang, w, alt, m, y) => { const g = new T.CylinderGeometry(5, 5, alt, 10, 1, true, ang - w / 2, w); const o = poe(g, m, f, 0, y); o.castShadow = false; return o; };
    const arco = (ang, w, alt, y) => { for (const s of [-1, 1]) { const b = poe(new T.BoxGeometry(.16, alt + .16, .2), mat.madeira, f, Math.sin(ang + s * w / 2) * 5, y, Math.cos(ang + s * w / 2) * 5); b.rotation.y = ang + s * w / 2; } const g = new T.TorusGeometry(5.03, .05, 5, 10, w); const t = poe(g, mat.ouro, f, 0, y + alt / 2 + .05); t.rotation.set(Math.PI / 2, 0, Math.PI / 2 - ang - w / 2); };
    arco(0, .36, 2.3, 1.36);
    // (ideia da IA, sem o sim do Juan) a mica sai da pedra em folha pequena, então janela grande é treliça de ripa com muitas folhas. O peitoril e a verga atravessam a parede, e por dentro tem moldura
    const grade = (a, w, alt, y) => { for (const r of [5.035, 4.615]) { for (const t of [-1, 1]) { const b = poe(new T.BoxGeometry(.03, alt, .03), mat.madeira, f, Math.sin(a + t * w / 6) * r, y, Math.cos(a + t * w / 6) * r); b.rotation.y = a; b.castShadow = false; } for (const h of [-1, 0, 1]) { const b = poe(new T.BoxGeometry(r * w, .03, .03), mat.madeira, f, Math.sin(a) * r, y + h * alt / 4, Math.cos(a) * r); b.rotation.y = a; b.castShadow = false; } }
      for (const s of [-1, 1]) { const b = poe(new T.BoxGeometry(.09, alt + .1, .1), mat.madeira, f, Math.sin(a + s * w / 2) * 4.66, y, Math.cos(a + s * w / 2) * 4.66); b.rotation.y = a + s * w / 2; b.castShadow = false; }
      for (const [dy, e] of [[-alt / 2 - .045, .07], [alt / 2 + .05, .06]]) { const b = poe(new T.BoxGeometry(5 * w + .24, e, .54), mat.madeira, f, Math.sin(a) * 4.84, y + dy, Math.cos(a) * 4.84); b.rotation.y = a; } };
    // a porta: batente que atravessa a parede, verga, soleira, e a esteira grossa enrolada em cima, que desce pra fechar
    for (const s of [-1, 1]) { const b = poe(new T.BoxGeometry(.13, 2.36, .56), mat.madeira, f, Math.sin(s * .192) * 4.86, 1.4, Math.cos(s * .192) * 4.86); b.rotation.y = s * .192; }
    poe(new T.BoxGeometry(2.08, .15, .6), mat.madeira, f, 0, 2.62, 4.8); poe(uv(new T.BoxGeometry(1.74, .05, .6), .5, .25), mat.mesa, f, 0, .232, 4.84);
    { const r = poe(uv(new T.CylinderGeometry(.115, .115, 1.7, 14), 2, 2), mEsteira, f, 0, 2.5, 5.17); r.rotation.z = Math.PI / 2; for (const x of [-.55, .55]) { const t = poe(new T.TorusGeometry(.12, .012, 5, 14), mCorda, f, x, 2.5, 5.17); t.rotation.y = Math.PI / 2; t.castShadow = false; vara(f, mCorda, [x, 2.6, 5.12], [x, 2.7, 5.02], .008, .008, 4).castShadow = false; } }
    // lenha empilhada debaixo do beiral, encostada na parede
    { const a = 1.72, k = Math.cos(a), s = Math.sin(a); for (const [r, n] of [[5.07, 7], [5.24, 6]]) for (let i = 0; i < n; i++) { const o = poe(uv(new T.CylinderGeometry(.078 + (i * 7 % 3) * .008, .084, 1.25 + (i * 5 % 4) * .05, 7), 1, .5), i % 3 ? mat.casca : mat.madeira, f, s * (r + (i % 2) * .03), .31 + i * .162, k * (r + (i % 2) * .03)); o.rotation.set(0, a, Math.PI / 2); } }
    for (const a of [-1.05, -.62, .62, 1.05, 2.4, -2.4]) { furo(a, .17, 1.35, mMi, 1.7); arco(a, .17, 1.35, 1.7); grade(a, .17, 1.35, 1.7); const d = furo(a, .17, 1.35, mMd, 1.7); d.scale.set(.93, 1, .93); }
  }
  // carrinho: casco laqueado, arcos de madeira, teto trançado, dois bancos (frente = -z)
  const laca = R('trama', 1), lacaV = R('trama', 1, { color: 0x7d7364 });
  const carrinho = (x, z, ry, velho) => {
    const g = new T.Group(), k = new T.Group(); g.add(k); g.position.set(x, altura(x, z), z); g.rotation.y = ry; if (velho) k.rotation.set(.06, 0, .13); cena.add(g);
    const s = new T.Shape(); s.moveTo(-1.78, .5); s.quadraticCurveTo(-1.98, .95, -1.7, 1.04); s.lineTo(-1.5, 1.04); s.lineTo(-1.42, .8); s.lineTo(.62, .8); s.lineTo(.74, 1.02); s.quadraticCurveTo(1.5, 1.02, 1.92, .74); s.quadraticCurveTo(2.06, .58, 1.9, .42); s.lineTo(1.66, .42); s.absarc(1.2, .42, .46, 0, Math.PI, false); s.lineTo(-.74, .36); s.absarc(-1.2, .42, .46, 0, Math.PI, false); s.lineTo(-1.78, .5);
    const e = new T.ExtrudeGeometry(s, { depth: 1.34, bevelEnabled: true, bevelSize: .06, bevelThickness: .09, bevelSegments: 4, curveSegments: 14 }); e.translate(0, 0, -.67); e.rotateY(Math.PI / 2);
    const uv = e.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .75, uv.getY(i) * .75); poe(e, velho ? lacaV : laca, k);
    for (const l of [-1, 1]) { for (const X of [-1.2, 1.2]) { const p = poe(new T.TorusGeometry(.5, .04, 8, 20, Math.PI), mat.madeira, k, l * .77, .42, -X); p.rotation.y = Math.PI / 2; } const f = poe(new T.CylinderGeometry(.045, .045, 2.2, 8), mat.madeira, k, l * .76, .82, .42); f.rotation.x = Math.PI / 2; }
    const arco = (Z, inc) => { const c = new T.CatmullRomCurve3([[-.7, .85], [-.74, 1.5], [-.6, 1.98], [0, 2.14], [.6, 1.98], [.74, 1.5], [.7, .85]].map(([a, b]) => V(a, b, (b - .85) * inc))); poe(new T.TubeGeometry(c, 26, .035, 7), mat.madeira, k, 0, 0, Z); };
    arco(-.66, .24); arco(.42, .02); arco(1.52, -.12);
    if (!velho) { const t = new T.CylinderGeometry(1.06, 1.06, 2.05, 18, 4, true, -.68, 1.36); t.rotateX(-Math.PI / 2); poe(t, R('trama', 1, { side: T.DoubleSide }), k, 0, 1.1, .38); }
    for (const Z of [.35, 1.18]) { poe(new T.BoxGeometry(1.2, .13, .48), mEsteira, k, 0, .9, Z); const c = poe(new T.BoxGeometry(1.2, .46, .09), mEsteira, k, 0, 1.15, Z + .27); c.rotation.x = .16; }
    const col = poe(new T.CylinderGeometry(.025, .025, .5, 7), mat.madeira, k, -.28, 1.12, -.52); col.rotation.x = -.9; const vol = poe(new T.TorusGeometry(.17, .02, 7, 24), mat.madeira, k, -.28, 1.3, -.3); vol.rotation.x = -.55; poe(new T.BoxGeometry(.32, .022, .022), mat.madeira, vol);
    for (const l of [-1, 1]) { const f = poe(new T.CylinderGeometry(.1, .12, .16, 14), mat.mica, k, l * .5, .82, -1.86); f.rotation.x = Math.PI / 2; f.castShadow = false; poe(new T.TorusGeometry(.12, .022, 6, 20), mat.ouro, k, l * .5, .82, -1.94); }
    const rodas = []; for (const Z of [-1.2, 1.2]) for (const l of [-1, 1]) { if (velho && Z < 0 && l > 0) continue; const r = new T.Group(); r.position.set(l * .79, .42, Z); (velho ? k : g).add(r); const p = poe(new T.TorusGeometry(.33, .095, 10, 26), mat.borracha, r); p.rotation.y = Math.PI / 2; const a = poe(new T.TorusGeometry(.235, .022, 6, 24), mat.ouro, r); a.rotation.y = Math.PI / 2; for (let i = 0; i < 5; i++) { const t = poe(new T.BoxGeometry(.045, .47, .06), mat.madeira, r); t.rotation.x = i / 5 * Math.PI; } const c = poe(new T.CylinderGeometry(.075, .075, .14, 12), mat.ouro, r); c.rotation.z = Math.PI / 2; rodas.push(r); }
    rodas.forEach((r) => juntar(r)); juntar(k, new Set([...rodas, vol]));
    const sol = [x, z, velho ? 1.35 : 1.5]; solidos.push(sol); return { g, corpo: k, rodas, vol, sol, x, z, ry };
  };
  const carro = carrinho(ALDEIA.x + 16.5, ALDEIA.z + 1.2, -1.45, false);
  carrinho(LUGAR.espelho.x + .9, LUGAR.espelho.z - 3.7, .5, true);

  // bancada na frente da sua casa
  const fx = ALDEIA.x - LAR.x, fz = ALDEIA.z - LAR.z, fl = Math.hypot(fx, fz), ux = fx / fl, uz = fz / fl;
  const bancada = new T.Group(); bancada.position.set(LAR.x + ux * 7.2 - uz * 3, 0, LAR.z + uz * 7.2 + ux * 3); bancada.position.y = altura(bancada.position.x, bancada.position.z) + .15; bancada.rotation.y = Math.atan2(ux, uz); cena.add(bancada);
  poe(deCima(new T.BoxGeometry(1.7, .1, .8), .6), mat.mesa, bancada, 0, .92); for (const [a, b] of [[-.75, -.3], [.75, -.3], [-.75, .3], [.75, .3]]) poe(new T.CylinderGeometry(.05, .07, .9, 7), mat.madeira, bancada, a, .45, b);
  for (const a of [-.75, .75]) vara(bancada, mat.madeira, [a, .3, -.3], [a, .3, .3], .03, .03, 6); vara(bancada, mat.madeira, [-.75, .3, 0], [.75, .3, 0], .03, .03, 6); for (const a of [-.75, .75]) for (const b of [-.3, .3]) poe(new T.CylinderGeometry(.062, .062, .05, 8), mat.ouro, bancada, a, .84, b); // travessas embaixo e anel de cobre no alto de cada perna
  solidos.push([bancada.position.x, bancada.position.z, .75]);
  const porta = V(LAR.x + ux * 5.1, 0, LAR.z + uz * 5.1);
  // as redes de todas as casas; só a da sua casa serve pra dormir
  const redes = []; casas.forEach((c, i) => { for (const l of [-1, 1]) { const A = l * 2.55 * 1.12, B = -.1 * .92; redes.push({ p: V(c.x + A * Math.cos(c.t) + B * Math.sin(c.t), 0, c.z - A * Math.sin(c.t) + B * Math.cos(c.t)), minha: i === 4 }); } });

  // fogueiras
  const chamas = [], faiscas = [];
  const pedraGeo = (r, sd) => { const g = new T.SphereGeometry(r, 9, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .2 * Math.sin(x * 3.1 / r + sd) * Math.cos(z * 2.7 / r + sd * 2) + .12 * Math.sin(y * 5 / r + sd * 3); p.setXYZ(i, x * k, y * k * .7, z * k); } return g; };
  const fogueira = (x, z, esc) => {
    const g = new T.Group(), st = new T.Group(); g.position.set(x, altura(x, z) + .08, z); g.scale.setScalar(esc); st.position.copy(g.position); st.scale.copy(g.scale); cena.add(g, st);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + entre(-.08, .08), p = poe(pedraGeo(entre(.2, .3), i * 1.7), mat.pedra, st, Math.cos(a) * .98, .09, Math.sin(a) * .98); p.rotation.y = rnd() * 6; }
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, t = poe(new T.CylinderGeometry(.06, .095, 1.2, 7), mat.carvao, st, Math.cos(a) * .3, .36, Math.sin(a) * .3); t.rotation.set(Math.sin(a) * -.72, 0, Math.cos(a) * .72); }
    const fogo = new T.Group(); g.add(fogo);
    const br = new T.Mesh(new T.CircleGeometry(.62, 20), new T.MeshBasicMaterial({ map: tx.brilho, color: new T.Color(2.4, 1, .3), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); br.rotation.x = -Math.PI / 2; br.position.y = .1; fogo.add(br);
    for (let i = 0; i < 8; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: tx.fogo, color: new T.Color(1.5, .82, .38), blending: T.AdditiveBlending, depthWrite: false, fog: false })); sp.userData = { f: i / 8, x: entre(-.2, .2), z: entre(-.2, .2), v: entre(.75, 1.15) }; fogo.add(sp); chamas.push(sp); }
    const n = 16, pos = new Float32Array(n * 3), fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(fg, new T.PointsMaterial({ color: new T.Color(3, 1.5, .5), map: tx.brilho, size: .11, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); pts.frustumCulled = false; fogo.add(pts);
    faiscas.push({ pos, at: fg.attributes.position, par: Array.from({ length: n }, () => [rnd(), entre(.25, .5), rnd() * 6.3, entre(.5, 1.4)]) });
    const b = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, blending: T.AdditiveBlending, depthWrite: false, opacity: .5, fog: false })); b.scale.setScalar(6); b.position.y = .9; fogo.add(b);
    const luz = new T.PointLight(0xff8a36, 0, 30, 1.5); luz.position.set(0, 1.5, 0); g.add(luz); solidos.push([x, z, 1.05 * esc]);
    return { g, fogo, luz, base: 40 * esc, aceso: true };
  };
  const fogos = [fogueira(ALDEIA.x, ALDEIA.z, 1.1), fogueira(LUGAR.fogueira.x, LUGAR.fogueira.z, 1.5)];

  // postes de luz da aldeia: uma vara verde vergada e posta pra secar assim, com pé de cerâmica, e o lampião pendurado na ponta. (px, pz): pra onde ela se curva
  const halos = [], gVara = tubo([[0, -.1], [.03, .8], [.0, 1.7], [.03, 2.3], [.13, 2.68], [.3, 2.88], [.48, 2.92], [.62, 2.86]].map(([x, y]) => V(x, y, 0)), .085, .026, 9);
  const poste = (x, z, px, pz) => { const g = new T.Group(), X = .6, Y = 2.87, e = 1.6; g.position.set(x, altura(x, z), z); g.rotation.y = Math.atan2(-(pz - z), px - x); cena.add(g); poe(gVara, mat.madeira, g); poe(perfil([[.16, 0], [.2, .1], [.12, .3], [.09, .5]]), mat.cer, g); deMeshy(g, X, Y, 0, e, mat.mica);
    const b = new T.Sprite(new T.SpriteMaterial({ map: tx.brilho, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 })); b.scale.setScalar(2.8); b.position.set(X, Y - LAMPIAO.luz * e, 0); g.add(b); halos.push(b.material); solidos.push([x, z, .2]); };
  for (const a of [-.42, .42, 1.62, 2.77, 3.84, 4.92]) poste(ALDEIA.x + Math.cos(a) * 12.4, ALDEIA.z + Math.sin(a) * 12.4, ALDEIA.x, ALDEIA.z);
  poste(ALDEIA.x + 21, ALDEIA.z - 5, ALDEIA.x + 21, ALDEIA.z); poste(ALDEIA.x + 21, ALDEIA.z + 2.6, ALDEIA.x + 21, ALDEIA.z);
  for (const a of [.6, 2, 3.3, 4.5]) { const b = new T.Group(); b.position.set(ALDEIA.x + Math.cos(a) * 3, altura(ALDEIA.x, ALDEIA.z) + .2, ALDEIA.z + Math.sin(a) * 3); b.rotation.y = -a + Math.PI / 2; cena.add(b); /* banco de meia tora: a casca pra baixo, a face lavrada pra cima, e uma esteira de sentar */ poe(uv(new T.CylinderGeometry(.23, .25, 1.72, 12, 1, false, 0, Math.PI).rotateZ(-Math.PI / 2), 1, .4), mat.casca, b, 0, .46); poe(uv(new T.BoxGeometry(1.72, .035, .47), 1, .3), mat.mesa, b, 0, .475); poe(uv(new T.BoxGeometry(1.05, .02, .4), 1, .4), mEsteira, b, 0, .5).castShadow = false; for (const q of [-.55, .55]) poe(new T.CylinderGeometry(.15, .17, .42, 9), mat.casca, b, q, .21); solidos.push([b.position.x, b.position.z, .6]); }

  // fitas laranja: marcam a entrada e o rumo de cada trilha
  const mFita = L({ color: 0xe0641c, side: T.DoubleSide, emissive: 0x5a1c04 });
  // (o torto sorteado é o padrão; quem passa o valor não mexe no sorteio da mata)
  const marco = (x, z, m = mFita, torto = entre(-.05, .05)) => { const p = poe(new T.CylinderGeometry(.07, .1, 2, 7), mat.madeira, cena, x, altura(x, z) + .95, z); p.rotation.z = torto; const a = poe(new T.CylinderGeometry(.115, .115, .22, 9, 1, true), m, cena, x, altura(x, z) + 1.6, z); a.rotation.z = p.rotation.z; for (const s of [0, 1]) { const g = new T.PlaneGeometry(.12, .62, 1, 4); g.translate(0, -.31, 0); const f = poe(g, vento(m.clone(), -.35), cena, x + .1, altura(x, z) + 1.58, z + s * .12); f.rotation.y = 1.2 + s; } solidos.push([x, z, .25]); };
  marco(curva(-34) + 5.3, -31.6); marco(curva(-34) + 5.6, -39.6); marco(19.5, -40.4); marco(curva(-66) - 5.3, -63.6); marco(curva(-66) - 5.4, -69.4); marco(-21.5, -71); marco(curva(-104) + 5.4, -104);

  // mata
  const livre = (x, z, folga) => Math.abs(x - curva(z)) > 5.6 + folga && Math.hypot(x - ALDEIA.x, z - ALDEIA.z) > 25 + folga && distTrilha(x, z) > 1.7 + folga && !(x > ALDEIA.x && x < 0 && Math.abs(z - ALDEIA.z) < 5) && Object.values(LUGAR).every((l) => Math.hypot(x - l.x, z - l.z) > 3 + folga);
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = V(1, 1, 1), cor = new T.Color();
  const rasteiros = [], troca = criarTroca(cena);
  const LONGE_CHAO = 70; // a partir de quantos metros somem os trechos de planta do chão das listas pequenas (até 260)
  const instanciadas = [], instanciar = (lista, partes, tons) => partes.forEach(([g, m, sombra]) => {
    if (!lista.bloco && !lista.arvore) { // divide em trechos da estrada: só desenha o que aparece
      if (lista.length <= 260) { lista.longe ||= LONGE_CHAO; if (tons) for (const p of lista) p.c ||= um(tons); } // a cor sai no sorteio antes de dividir, na ordem de sempre: assim nenhuma planta muda de cor
      const bl = new Map(); for (const p of lista) { const k = Math.floor(p.z / 26); if (!bl.has(k)) bl.set(k, Object.assign([], { bloco: true, longe: lista.longe })); bl.get(k).push(p); }
      for (const b of bl.values()) instanciar(b, [[g, m, sombra]], tons); return; }
    const o = new T.InstancedMesh(g, m, lista.length); o.castShadow = sombra && !!lista.arvore; /* planta do chão só recebe sombra: quem faz é árvore */ o.receiveShadow = true; if (m.userData.vazada) o.customDepthMaterial = m.userData.vazada; o.frustumCulled = !!lista.bloco; if (lista.longe) rasteiros.push([o, lista[0].z, lista.longe]);
    lista.forEach((p, i) => { M.compose(V(p.x, p.y, p.z), Q.setFromEuler(E.set(p.i || 0, p.r, p.j || 0)), S.set(p.s * (p.l || 1), p.s, p.s * (p.l || 1))); o.setMatrixAt(i, M); if (tons) o.setColorAt(i, cor.set(p.c || (p.c = um(tons)))); }); if (lista.bloco) { o.computeBoundingSphere(); o.boundingSphere.radius += 1; } cena.add(o); instanciadas.push(o);
  });
  const tronco = (h, r) => { const g = new T.CylinderGeometry(r * .5, r, h, 13, 9), p = g.attributes.position; g.translate(0, h / 2 - .3, 0); for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.max(0, 1.4 - y) * .5 * (1 + .7 * Math.cos(a * 4)); p.setX(i, p.getX(i) * k + Math.sin(y * .5) * .12); p.setZ(i, p.getZ(i) * k + Math.cos(y * .4) * .1); } g.computeVertexNormals(); return g; };
  // a copa deixa passar luz: sombra com furos, pra estrada ficar manchada de sol
  const vazada = (m) => { const d = new T.MeshDepthMaterial({ map: m.map, alphaTest: .4, side: T.DoubleSide }); d.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vFuro;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n vec4 pf = vec4(transformed, 1.);\n #ifdef USE_INSTANCING\n pf = instanceMatrix * pf;\n #endif\n vFuro = (modelMatrix * pf).xyz;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vFuro;\nvoid main() { vec3 f_ = vFuro * vec3(1.3, 1.1, 1.3); if (sin(f_.x + sin(f_.y * 1.7) * 1.3) + sin(f_.y * 1.31 + f_.z * .6) + sin(f_.z * 1.13 + sin(f_.x * 1.9)) > -.75) discard;'); }; return d; };
  const semear = (n, folga, sMin, sMax, larg, sol) => { const l = []; let k = 0; while (l.length < n && k++ < n * 40) { const z = entre(-178, 44), lado = rnd() < .5 ? -1 : 1, x = curva(z) + lado * (5.6 + Math.pow(rnd(), 1.35) * larg); if (!livre(x, z, folga)) continue; if (sol && l.concat(sol.outros || []).some((p) => Math.hypot(p.x - x, p.z - z) < sol.min)) continue; l.push({ x, z, y: altura(x, z), r: rnd() * 6.3, s: entre(sMin, sMax), i: entre(-.05, .05), j: entre(-.05, .05) }); if (sol) solidos.push([x, z, sol.raio]); } return l; };
  const verdes = [0xffffff, 0xe2ecc8, 0xfff2cc, 0xcfe0c4, 0xefe2b4];
  const fronde = (comp, larg, queda, ang, sy = 7) => { const g = new T.PlaneGeometry(larg, comp, 2, sy); g.translate(0, comp / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / comp, a = ang - t * queda; p.setXYZ(i, p.getX(i), Math.sin(a) * comp * t - Math.abs(p.getX(i)) * .35, Math.cos(a) * comp * t); g.attributes.normal.setXYZ(i, p.getX(i) * .6, .9, .35 * t); } return g; };
  const coroa = (n, comp, larg, queda, y, sy) => { const gs = []; for (let i = 0; i < n; i++) { const g = fronde(comp * entre(.85, 1.1), larg, queda, entre(.55, 1.15), sy); g.rotateY(i / n * 6.28 + entre(-.2, .2)); g.translate(0, y, 0); gs.push(g); } return mergeGeometries(gs); };
  const floresta = (lista, vars, fazer, folha, casca, tons, dist) => { const ini = troca.itens.length; folha.userData.vazada ||= vazada(folha); for (let v = 0; v < vars; v++) troca.por(lista.filter((_, i) => i % vars === v), fazer(), [casca, folha], tons, dist, um); return troca.itens.slice(ini); };
  const fA = ramo('ramoA', .004), fB = ramo('ramoB', .008), fC = ramo('ramoC', .006), claro = R('casca', .8, { color: 0xe8e2d4 });
  // árvore grande: jequitibá e companhia
  const grandes = semear(120, 1, .85, 1.3, 62, { min: 4.6, raio: .75 });
  const tGrandes = floresta(grandes, 4, () => copada({ alt: entre(13, 16), livre: entre(.4, .52), r: .5, copa: entre(4.6, 5.8), galhos: 9, ramos: 5, pontas: 3, tam: 2.3 }), fA, mat.casca, verdes, 30);
  // angico: copa aberta, folha miudinha que deixa passar luz
  const angicos = semear(56, .8, .9, 1.25, 58, { min: 4.2, raio: .5, outros: grandes });
  const tAngicos = floresta(angicos, 3, () => copada({ alt: entre(11, 13), livre: .5, r: .3, copa: entre(4.4, 5.4), galhos: 8, ramos: 4, pontas: 3, tam: 2.4, achata: .4, sobe: .75, raiz: .4 }), fC, claro, verdes, 28);
  const medias = semear(170, .2, .75, 1.3, 60, { min: 2.6, raio: .35, outros: grandes.concat(angicos) });
  const tMedias = floresta(medias, 3, () => copada({ alt: entre(6.5, 8), livre: .34, r: .17, copa: entre(2.2, 2.8), galhos: 7, ramos: 4, pontas: 2, tam: 1.7, raiz: .3 }), fB, mat.casca, verdes, 22);
  const todas = grandes.concat(angicos, medias);
  // embaúba na beira da estrada, araucária furando a mata
  const embs = semear(34, .1, .75, 1.15, 16, { min: 3.2, raio: .25, outros: todas });
  const tEmbs = floresta(embs, 3, embaubeira, ramo('embauba', .006, 1, [1.5, 1.42, 1.25]), R('cascaB', .5, { color: 0xfff6e4 }), [0xffffff, 0xeaf2d8, 0xfff4d8], 26);
  const arau = semear(20, 5, .9, 1.15, 30, { min: 9, raio: .5, outros: todas });
  const tArau = floresta(arau, 2, araucaria, ramo('grimpa', .002, 1, [1.5, 1.45, 1.3]), mat.casca, [0xffffff, 0xdfe8d8], 24);
  // ipês em flor, com pétala no chão
  const ipes = semear(15, .3, .95, 1.35, 13, { min: 3.4, raio: .4, outros: todas.concat(embs) });
  const tIpes = floresta(ipes, 2, () => copada({ alt: 9, livre: .38, r: .24, copa: 3.1, galhos: 8, ramos: 4, pontas: 3, tam: 1.55, raiz: .3 }), ramo('ramoIpe', .006, 1, [1.25, 1.2, 1.1]), claro, [0xffffff, 0xfff0d0, 0xfff8e0], 34);
  { const l = []; for (const p of ipes) for (let i = 0; i < 46; i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * 3.6, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; l.push({ x, z, y: altura(x, z) + .09, r: rnd() * 6, s: entre(.6, 1.3) }); } const g = new T.CircleGeometry(.07, 5); g.rotateX(-Math.PI / 2); instanciar(l, [[g, L({ color: 0xf6c23a, side: T.DoubleSide }), false]]); }
  // (pedido do Juan) "o mapa em geral... as florestas": todas as espécies iam misturadas por igual do começo ao fim, então todo lugar parecia o mesmo. (ideia da IA, sem o sim do Juan)
  // Agora o caminho atravessa três matas: ipê em flor perto da vila, araucária na estrada e embaúba fina e alta na trilha da folha.
  // Nenhum tronco sai do lugar e nada é sorteado aqui: a árvore só troca de espécie, então moita, caminho e ronda continuam iguais. quanto: de cada dez, quantas trocam
  const TRECHOS = [
    { nome: 'ipezal', de: [...tMedias, ...tAngicos], para: tIpes, quanto: 9, onde: (p) => p.z > -17 && p.z < 40 && Math.abs(p.x - curva(p.z)) < 24 },
    { nome: 'pinheiral', de: [...tGrandes, ...tAngicos], para: tArau, quanto: 9, onde: (p) => p.z <= -12 && p.z > -62 && Math.abs(p.x - curva(p.z)) < 46 && distTrilha(p.x, p.z) > 13 },
    { nome: 'embaubal', de: [...tMedias, ...tAngicos], para: tEmbs, quanto: 10, onde: (p) => p.z < -28 && p.z > -64 && distTrilha(p.x, p.z) < 20 },
  ];
  const trechos = {}; for (const t of TRECHOS) { let n = 0, k = 0; const saiu = []; for (const e of t.de) for (let i = e.lista.length - 1; i >= 0; i--) { const q = e.lista[i]; if (!t.onde(q) || n++ * 7 % 10 >= t.quanto) continue; const alvo = t.para[k++ % t.para.length]; e.lista.splice(i, 1); alvo.lista.push(q); saiu.push(q); } trechos[t.nome] = saiu; }
  { const l = []; for (const p of trechos.ipezal) for (let i = 0; i < 40; i++) { const a = i * 2.4 + p.r, r = Math.sqrt((i + .5) / 40) * 3.4, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; l.push({ x, z, y: altura(x, z) + .09, r: i * 1.7, s: .6 + (i * 7 % 10) * .07 }); } const g = new T.CircleGeometry(.07, 5); g.rotateX(-Math.PI / 2); instanciar(l, [[g, L({ color: 0xf6c23a, side: T.DoubleSide }), false]]); }
  // mata baixa: arbusto, guaimbê, helicônia e samambaia fechando os vãos
  const bA = ramo('ramoA', .02), bB = ramo('ramoB', .025);
  instanciar(semear(260, -.4, .8, 1.7, 46), [[arbusto(13, 1.25), bB, true]], verdes); instanciar(semear(200, -.2, .8, 1.6, 46), [[arbusto(12, 1.35), bA, true]], verdes);
  { const [t, f] = roseta(13, .75, .78), l = semear(330, -.95, .7, 1.45, 24); instanciar(l, [[t, L({ color: 0x5d7a34 }), false], [f, ramo('guaimbe', .02, 1, [1.4, 1.35, 1.2]), true]], verdes); }
  { const m = cartao(tx.larga, .03), l = semear(120, -.5, .9, 1.5, 9); instanciar(l, [[(() => { const gs = []; for (let i = 0; i < 9; i++) { const g = fronde(1.5 * entre(.8, 1.1), .42, .75, entre(1.1, 1.42), 5); g.rotateY(i * 2.4); gs.push(g); } return mergeGeometries(gs); })(), m, true]], verdes); instanciar(l.filter((_, i) => i % 5 < 3), [[florHeliconia(), L({ color: 0xd8301c, emissive: 0x2a0602 }), false]]); instanciar(semear(190, -.9, .75, 1.5, 26), [[coroa(10, 1.15, .46, 1.05, .03, 5), m, true]], verdes); }
  const mFronde = ramo('jeriva', .01, 0, [1.35, 1.28, 1.15]);
  const palm = semear(62, .5, .8, 1.3, 48, { min: 3, raio: .3, outros: todas.concat(embs) });
  palm.arvore = true; instanciar(palm, [[tronco(8, .19), mat.cascaB, true], [coroa(17, 3.7, 1.7, 1.5, 7.6), mFronde, true]], verdes);
  instanciar(semear(560, -.8, .7, 1.5, 34), [[coroa(8, 1.1, .46, 1.1, .02, 3), ramo('jeriva', .05, 0, [1.3, 1.4, 1.1]), false]], verdes);
  const tufo = () => { const gs = []; for (let i = 0; i < 3; i++) { const g = new T.PlaneGeometry(1.25, .62); g.translate(0, .2, 0); g.rotateY(i * 1.05); const n = g.attributes.normal; for (let k = 0; k < 4; k++) n.setXYZ(k, 0, 1, 0); gs.push(g); } return mergeGeometries(gs); };
  const beira = []; for (let i = 0; i < 9500; i++) { const z = entre(-176, 40), l = rnd() < .5 ? -1 : 1, x = curva(z) + l * (4.5 + Math.pow(rnd(), 2.1) * 9); if (Math.hypot(x - ALDEIA.x, z - ALDEIA.z) < 17 || distTrilha(x, z) < 1 || (x > ALDEIA.x && x < 0 && Math.abs(z - ALDEIA.z) < 4)) continue; if (casas.some((k) => Math.hypot(x - k.x, z - k.z) < 6.6)) continue; beira.push({ x, z, y: altura(x, z) - .02, r: rnd() * 6.3, s: entre(.45, 1.05) * (Math.abs(x - curva(z)) < 5.4 ? .6 : 1), i: entre(-.12, .12), j: entre(-.12, .12) }); }
  beira.longe = 62; instanciar(beira, [[tufo(), ramo('capim', .1, 0, [1.12, 1.12, .98]), false]], [0xfff0cc, 0xf0e0b0, 0xe0e4b8, 0xd4e0ac, 0xf4ecd0]);
  const capins = semear(5200, -1.45, .55, 1.35, 30); capins.longe = 85;
  for (let i = 0; i < 260; i++) { const a = rnd() * 6.3, r = entre(15.2, 25), x = ALDEIA.x + Math.cos(a) * r, z = ALDEIA.z + Math.sin(a) * r; if (Math.cos(a) > .93 || CASAS.some((c) => Math.hypot(c.x - x, c.z - z) < 7)) continue; capins.push({ x, z, y: altura(x, z), r: rnd() * 6, s: entre(.7, 1.3) }); }
  instanciar(capins, [[tufo(), ramo('capim', .08, 0, [1.05, 1.12, .95]), false]], verdes);
  // roça misturada: milho, mandioca e fruta
  const roca = (n, r0, r1, sMin, sMax) => { const l = []; let k = 0; while (l.length < n && k++ < 4000) { const a = entre(.9, 5.6), r = entre(r0, r1), x = ALDEIA.x + Math.cos(a) * r, z = ALDEIA.z + Math.sin(a) * r; if (CASAS.some((c) => Math.hypot(c.x - x, c.z - z) < 7.6) || Math.hypot(x - bancada.position.x, z - bancada.position.z) < 3 || Math.abs(x - curva(z)) < 7) continue; l.push({ x, z, y: altura(x, z), r: rnd() * 6.3, s: entre(sMin, sMax) }); } return l; };
  { const p = []; for (let i = 0; i < 4; i++) { const g = fronde(.95, .3, 1.5, 1); g.rotateY(i * 1.57); g.translate(0, .5 + i * .32, 0); p.push(g); } const h = new T.CylinderGeometry(.03, .045, 2.1, 5); h.translate(0, 1, 0);
    instanciar(roca(150, 17, 25, .8, 1.25), [[h, L({ color: 0x7d8a3a }), false], [mergeGeometries(p), cartao(tx.fronde, .03), true]], [0xffffff, 0xf4e58a, 0xdff0a0]);
    instanciar(roca(70, 17, 25, .7, 1.1), [[arbusto(9, 1.1).translate(0, .75, 0), ramo('ramoB', .04, 0), true], [h.clone().scale(1, .6, 1), mat.casca, false]], verdes);
    const fruta = roca(9, 21, 26, .75, 1); fruta.forEach((f) => solidos.push([f.x, f.z, .4])); floresta(fruta, 1, () => copada({ alt: 5.6, livre: .3, r: .2, copa: 2.3, galhos: 7, ramos: 4, pontas: 3, tam: 1.3, raiz: .3 }), fB, mat.casca, [0xfff0b0, 0xe5f0b0], 26); }
  // pedra da mica. A mica nasce em livro: folhas finas e lisas empilhadas, que soltam uma da outra e brilham quando a luz pega de lado (ideia da IA). É dela que sai a lasca que ele usa
  const livrosDeMica = (g) => { const pedras = [...g.children], tiro = new T.Raycaster(), meio = g.localToWorld(new T.Vector3(0, .5, 0)), folhas = [], q = new T.Quaternion(), q2 = new T.Quaternion(), solta = (n) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5; return s - Math.floor(s); };
    const tons = [0xffdca0, 0xc98d4e, 0xf2c07c, 0x8a5426, 0xe8b46c].map((c) => new T.Color(c));
    const livro = (pe, n, eixo, tam, quantas, k) => { for (let i = 0; i < quantas; i++) { const u = i / (quantas - 1) - .5, r = tam * (.74 + .5 * solta(k * 13 + i) - Math.abs(u) * .5), f = new T.CylinderGeometry(r, r * .98, .0022 + .003 * solta(k + i * 3), 6), p = f.attributes.position, cor = new Float32Array(p.count * 3), tom = tons[(k * 2 + i * 3) % tons.length];
      for (let v = 0; v < p.count; v++) { const x = p.getX(v), z = p.getZ(v), an = Math.round(Math.atan2(x, z) / 1.0472), fora = Math.hypot(x, z) > .001, e = fora ? 1 + .3 * (solta(k * 31 + i * 7 + an) - .5) : 1; p.setX(v, x * e); p.setZ(v, z * e * .82); tom.toArray(cor, v * 3); if (!fora) for (let c = 0; c < 3; c++) cor[v * 3 + c] *= .62; } // o miolo mais fundo, a beirada clara
      f.setAttribute('color', new T.BufferAttribute(cor, 3)); f.deleteAttribute('uv'); q.setFromUnitVectors(new T.Vector3(0, 1, 0), eixo); q2.setFromAxisAngle(n, u * .6 + .14 * (solta(k + i * 5) - .5)); f.applyQuaternion(q).applyQuaternion(q2); const c = pe.clone().addScaledVector(n, r * (.3 + .3 * solta(k * 5 + i))).addScaledVector(eixo, u * tam * .62); f.translate(c.x, c.y, c.z); folhas.push(f); } };
    // o veio: uma risca torta que sobe a pedra do lado virado pra planta, que é de onde se chega. Cada lugar dela leva um livro ou dois, cruzados
    for (let k = 0; k < 13; k++) { const t = k / 12, a = -1.42 + t * .98 + .1 * (solta(k + 40) - .5), h = .02 + .62 * Math.sin(t * 2.3) + .1 * (solta(k + 50) - .5), d = new T.Vector3(Math.sin(a), h, Math.cos(a)).normalize(); tiro.set(meio.clone().addScaledVector(d, 4), d.clone().negate()); const bate = tiro.intersectObjects(pedras, false)[0]; if (!bate) continue;
      const n = bate.face.normal.clone().transformDirection(bate.object.matrixWorld); livro(g.worldToLocal(bate.point.clone()), n, new T.Vector3(solta(k) - .5, .5 + solta(k + 9) * .6, solta(k + 20) - .5).cross(n).normalize(), .055 + .1 * Math.pow(solta(k * 3 + 2), 1.4), 7 + Math.round(5 * solta(k + 60)), k); }
    // e umas folhas soltas no pé da pedra
    const de = new T.Vector3(); for (let k = 0; k < 7; k++) { const a = -1.25 + solta(k + 70) * .9, r = 1.42 + solta(k + 80) * .4; de.set(Math.sin(a) * r, 0, Math.cos(a) * r); g.localToWorld(de); de.y = altura(de.x, de.z) + .02; g.worldToLocal(de); livro(de.clone(), new T.Vector3(1, 0, 0), new T.Vector3((solta(k) - .5) * .5, 1, (solta(k + 5) - .5) * .5).normalize(), .035 + .04 * solta(k + 90), 2, k + 100); }
    const geo = T.mergeGeometries(folhas).toNonIndexed(); geo.computeVertexNormals(); const o = new T.Mesh(geo, new T.MeshPhongMaterial({ vertexColors: true, specular: 0xb98a4c, shininess: 60, emissive: 0x24140a, transparent: true, opacity: .86 })); o.castShadow = false; o.receiveShadow = true; return o; };
  { const g = new T.Group(), p = LUGAR.mica; g.position.set(p.x + 1.3, altura(p.x + 1.3, p.z), p.z - .6); cena.add(g); for (const [x, y, z, r] of [[0, .5, 0, 1.25], [1, .3, -.9, .9], [-.5, .2, -1.1, .8], [.6, 1.2, -.3, .7]]) { const o = poe(pedraGeo(r, r * 7), mat.pedra, g, x, y, z); o.rotation.y = rnd() * 6; } for (let i = 0; i < 42; i++) rnd(); // as tábuas antigas sorteavam 42 vezes: sem gastar esses sorteios o resto do mapa mudava de lugar
    g.updateMatrixWorld(true); g.add(livrosDeMica(g)); solidos.push([p.x + 1.5, p.z - .7, 1.45]); }
  // algodoal
  { const l = []; for (let i = 0; i < 26; i++) { const a = rnd() * 6.3, r = entre(1.3, 4), x = LUGAR.pavio.x - 1.6 + Math.cos(a) * r, z = LUGAR.pavio.z + Math.sin(a) * r; if (distTrilha(x, z) < 1) continue; l.push({ x, z, y: altura(x, z), r: rnd() * 6, s: entre(.8, 1.25) }); }
    const b = []; for (let i = 0; i < 9; i++) { const g = new T.IcosahedronGeometry(.05, 1); const a = rnd() * 6.3; g.translate(Math.cos(a) * entre(.2, .55), entre(.7, 1.45), Math.sin(a) * entre(.2, .55)); b.push(g); }
    instanciar(l, [[arbusto(12, .95).translate(0, .3, 0), ramo('ramoB', .03, 0), true], [mergeGeometries(b), L({ color: 0xefe6d2, emissive: 0x2a251c }), false]]); }

  // abre o terreiro velho: o que a mata plantou ali dentro sai depois de tudo sorteado, senão o resto do mapa mudava de lugar
  { const { x: X, z: Z, r: R } = TERREIRO, nele = (x, z, f = 0) => Math.hypot(x - X, z - Z) < R + f; for (const t of troca.itens) t.lista = t.lista.filter((p) => !nele(p.x, p.z, .5));
    for (const o of instanciadas) { let mudou = false; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); if (nele(M.elements[12], M.elements[14], .2)) { o.setMatrixAt(i, M.makeScale(0, 0, 0)); mudou = true; } } if (mudou) o.instanceMatrix.needsUpdate = true; }
    for (let i = solidos.length - 1; i >= 0; i--) if (nele(solidos[i][0], solidos[i][1], .3)) solidos.splice(i, 1);
    // a roda de pedra: gasta, quase enterrada. O tamanho e o torto saem da conta, sem gastar sorteio
    const n = 74, q = (k) => { const s = Math.sin(k * 91.7) * 43758.5; return s - Math.floor(s); }, o = new T.InstancedMesh(pedraGeo(.3, 5), mat.pedra, n); for (let i = 0; i < n; i++) { const a = (i + q(i) * .5) / n * 6.283, r = R + .45 + q(i + 200) * .35, x = X + Math.sin(a) * r, z = Z + Math.cos(a) * r, s = .6 + q(i + 400) * .75; M.compose(V(x, altura(x, z) + .02, z), Q.setFromEuler(E.set(0, q(i + 600) * 6, 0)), S.set(s * 1.2, s * .62, s)); o.setMatrixAt(i, M); } S.set(1, 1, 1); o.receiveShadow = true; cena.add(o); }

  // céu pintado
  const ceu = { topo: { value: new T.Color() }, base: { value: new T.Color() }, sol: { value: V(0, 1, 0) }, brasa: { value: new T.Color() }, noite: { value: 0 }, uT: relogio };
  // serra ao longe
  for (const [r, h, c, f] of [[168, 14, 0x5f7a86, 1], [150, 7.5, 0x4a6457, 2]]) { const p = [], ix = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * 6.283, y = h * (.55 + .3 * Math.sin(a * 5 * f + 1) + .2 * Math.sin(a * 11 * f) + .1 * Math.sin(a * 23)); p.push(Math.cos(a) * r, -6, Math.sin(a) * r, Math.cos(a) * r, y, Math.sin(a) * r); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, fog: false })); m.material.onBeforeCompile = (s) => { s.uniforms.uSol = ceu.sol; s.uniforms.uBrasa = ceu.brasa; s.uniforms.uNoite = ceu.noite; s.vertexShader = 'varying vec3 vD;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vD = position;'); s.fragmentShader = 'varying vec3 vD; uniform vec3 uSol, uBrasa; uniform float uNoite;\n' + s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n { float q = max(dot(normalize(vD), uSol), 0.), hz = max(dot(normalize(vec3(vD.x, 0., vD.z)), normalize(vec3(uSol.x, 0., uSol.z))), 0.); gl_FragColor.rgb += uBrasa * (pow(q, 9.) * .5 + pow(hz, 3.) * .42) * (1. - uNoite); }'); }; m.frustumCulled = false; m.renderOrder = -.5; m.material.depthWrite = false; serras.push([m, new T.Color(c), r > 160 ? .62 : .42]); cena.add(m); }

  const domo = new T.Mesh(new T.SphereGeometry(190, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: ceu,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 topo, base, sol, brasa; uniform float noite, uT;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main(){ vec3 v = normalize(d); float az = abs(atan(v.z, v.x)), al = v.y;
        float t = mix(n(vec2(az*9., al*46.)) *.6 + n(vec2(az*22., al*110.+7.)) *.4, .5, smoothstep(.18, .5, al)); vec2 pl = v.xz / (max(al, 0.) + .16);
        float k = clamp(pow(max(al + (t-.5)*.13, 0.), .55), 0., 1.);
        vec3 c = mix(base, topo, k);
        float s = max(dot(v, normalize(sol)), 0.);
        c += brasa * (pow(s, 9.) * .5 + pow(s, 90.) * 1.6 + smoothstep(.9982,.9992,s) * 26.) * (1.-noite) + brasa * pow(max(dot(normalize(vec3(v.x,0,v.z)), normalize(vec3(sol.x,0,sol.z))),0.),3.) * exp(-abs(al)*9.) * .5 * (1.-noite*.85);
        float nu = smoothstep(.52,.8, n(pl*vec2(.9,1.7)+uT*.006) *.6 + n(pl*vec2(2.6,5.)+3.) *.28 + n(pl*vec2(8.,13.)) *.12) * smoothstep(.02,.2,al);
        c = mix(c, mix(base*.62 + topo*.35 + brasa * pow(s, 3.) * 1.5, topo*1.9, noite), nu * mix(.72, .42, noite));
        vec3 g = v*64.; vec3 gi = floor(g); float e = h(gi.xy + gi.z*17.3); vec3 q = fract(g)-.5;
        // (ideia da IA, sem o sim do Juan) noite sem lua, longe de cidade: a faixa clara do céu aparece inteira, as estrelas têm tamanho e cor diferentes e piscam devagar
        float fx = dot(v, normalize(vec3(.42, .5, -.76))), faixa = exp(-fx * fx * 16.), nv = n(v.xy * 5. + v.z * 3.) * .6 + n(v.zy * 13. + v.x * 7.) * .4, alto = noite * smoothstep(.03, .3, al);
        c += vec3(.36, .44, .7) * faixa * smoothstep(.2, .8, nv) * .34 * alto * (1. - nu); c *= 1. - faixa * smoothstep(.6, .4, n(v.xy * 9. + v.z * 4. + 3.)) * .25 * alto;
        float pisca = .72 + .28 * sin(uT * (1.5 + e * 40.) + e * 700.), tam = mix(.12, .3, fract(e * 91.));
        c += step(.982, e) * smoothstep(tam, .0, length(q)) * mix(vec3(1., .82, .62), vec3(.8, .9, 1.), fract(e * 37.)) * (.5 + fract(e * 57.) * .9) * pisca * alto;
        { vec3 g2 = v * 150.; vec3 i2 = floor(g2); float e2 = h(i2.xy + i2.z * 11.7); c += step(.992 - faixa * .035, e2) * smoothstep(.22, .0, length(fract(g2) - .5)) * (.25 + faixa * .3) * alto * (1. - nu * .8); }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  domo.frustumCulled = false; domo.renderOrder = -1; cena.add(domo);
  const hemi = new T.HemisphereLight(0xffffff, 0x4a3a28, 1), sol = new T.DirectionalLight(0xffffff, 2);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const k = sol.shadow.camera; k.left = k.bottom = -42; k.right = k.top = 42; k.far = 160; sol.shadow.intensity = .9; sol.shadow.bias = -.0006; sol.shadow.normalBias = .06; sol.shadow.autoUpdate = false;
  cena.add(hemi, sol, sol.target); cena.fog = new T.FogExp2(0x888888, .01);
  const fases = [ // hora, topo, base, brasa, sol, forçaSol, hemi, forçaHemi, neblina
    [0, 0x2f7fc0, 0xe9d6a8, 0xffc97c, 0xffdfaa, 6.4, 0xb4cbe6, 2.25, .0068],
    [.6, 0x35689c, 0xf3b86a, 0xffa040, 0xffc27e, 5.4, 0xaeb8d6, 1.75, .0092],
    [.86, 0x26407c, 0xd9854f, 0xf0702c, 0xff9a58, 3.6, 0x9298cc, 1.5, .0125],
    [1, 0x141d52, 0x6d4152, 0xe2521f, 0x9a4a40, .35, 0x5b62a0, .85, .016],
    [1.18, 0x060c2a, 0x1b2c5e, 0x7a2c18, 0x7f9fe8, .6, 0x4a60ac, .95, .0185]];
  // a manhã: cada linha é [no lusco-fusco, com o sol de pé]. Céu no alto, céu na beira, clarão do sol, cor e força do sol, cor e força do ar
  const AURORA = { topo: [0x2c416e, 0x4a8ad6], base: [0x9aa6b8, 0xf0d6a4], brasa: [0xd9a276, 0xffdc98], sol: [0xc8d2ec, 0xffe9c4], forca: [.5, 4.2], hemi: [0x8492b8, 0xbcd0ec], ar: [1.1, 2] }; let aur = 0;
  const ca = new T.Color(), cb = new T.Color(), mix = (a, b, f, alvo) => alvo.copy(ca.set(a)).lerp(cb.set(b), f);
  const luzCasa = new T.PointLight(0xffab5c, 0, 9, 1.3); cena.add(luzCasa);
  let sEm = 0, sP = V(1e9, 0, 0), sH = 0, ritmo = .1, pen = 0, esc = 0; // a sombra é a parte mais cara do quadro: refaz de tempo em tempo, ou quando você andou ou o sol mexeu
  // pen: quanto as casas estão apagadas por dentro, de 0 a 1. esc: quanto a vila inteira apagou (o lampião do Acendedor caiu)
  function luz(h, p, meio) {
    h = Math.min(1.18, h); let i = 0; while (i < fases.length - 2 && h > fases[i + 1][0]) i++;
    const a = fases[i], b = fases[i + 1], f = (h - a[0]) / (b[0] - a[0]), n = (q) => a[q] + (b[q] - a[q]) * f;
    mix(a[1], b[1], f, ceu.topo.value); mix(a[2], b[2], f, ceu.base.value); mix(a[3], b[3], f, ceu.brasa.value); mix(a[4], b[4], f, sol.color); sol.intensity = n(5); mix(a[6], b[6], f, hemi.color); hemi.intensity = n(7);
    if (aur > 0) { const k = suave(1, .84, h); // de manhã (ideia da IA, sem o sim do Juan): a mesma conta da tarde, puxada pra luz fria e clara de quem amanhece. k: 0 no lusco-fusco, 1 com o sol de pé
      const puxa = (alvo, cedo, dia) => alvo.lerp(ca.set(cedo).lerp(cb.set(dia), k), aur); puxa(ceu.topo.value, AURORA.topo[0], AURORA.topo[1]); puxa(ceu.base.value, AURORA.base[0], AURORA.base[1]); puxa(ceu.brasa.value, AURORA.brasa[0], AURORA.brasa[1]); puxa(sol.color, AURORA.sol[0], AURORA.sol[1]); puxa(hemi.color, AURORA.hemi[0], AURORA.hemi[1]);
      sol.intensity += (AURORA.forca[0] + (AURORA.forca[1] - AURORA.forca[0]) * k - sol.intensity) * aur; hemi.intensity += (AURORA.ar[0] + (AURORA.ar[1] - AURORA.ar[0]) * k - hemi.intensity) * aur; }
    mix(0x8a7c5a, 0x1b2448, Math.min(1, h), hemi.groundColor); cena.fog.density = n(8) * (1 + .15 * aur); cena.fog.color.copy(ceu.base.value).lerp(ceu.topo.value, .22);
    for (const [m, c, q] of serras) { m.position.set(p.x, 0, p.z); m.material.color.copy(c).multiplyScalar(1 - .86 * Math.min(1, h * .95)).lerp(cena.fog.color, q); }
    troca.atualiza(p); const noite = ceu.noite.value = suave(.98, 1.18, h), el = .4 * (1 - h) + .012, dir = V(-.2 + .75 * aur, 0, -1 + 1.75 * aur).normalize(); /* de manhã o sol nasce do outro lado */ for (const [o, z, q] of rasteiros) o.visible = Math.abs(z - p.z) < q + 26;
    ceu.sol.value.set(dir.x * Math.cos(el), Math.sin(el), dir.z * Math.cos(el));
    { let m = null, md = 1e9; for (const c of casas) { const q = Math.hypot(c.x - p.x, c.z - p.z); if (q < md) { md = q; m = c; } } luzCasa.position.set(m.x, 2.7, m.z); luzCasa.intensity = (7 + 4 * suave(.6, 1, h)) * (1 - suave(7.6, 9.6, md)) * (1 - pen * .82) * (1 - esc * .8); }
    const d = (h > 1.02 ? V(.4, .8, .35) : V(dir.x, Math.max(.16, Math.sin(el)), dir.z)).normalize();
    // a sombra anda de ponto em ponto do mapa, pra não tremer quando você anda
    const rx = V(0, 1, 0).cross(d).normalize(), ry = d.clone().cross(rx), pt = 84 / sol.shadow.mapSize.x;
    const al = rx.clone().multiplyScalar(Math.round(p.dot(rx) / pt) * pt).addScaledVector(ry, Math.round(p.dot(ry) / pt) * pt).addScaledVector(d, p.dot(d));
    sol.position.copy(al).addScaledVector(d, 80); sol.target.position.copy(al); domo.position.copy(p); { const a = suave(.62, 1, h), v = 1 - esc; mat.mica.color.setScalar((.75 + 1.9 * a) * (1 - pen * .88) * (.03 + .97 * v)); mDentro.emissiveIntensity = (.05 + .3 * a) * (1 - pen * .85) * v; for (const m of halos) m.opacity = .3 * a * v; lampiao.hora(a * (1 - pen * .85) * v); }
    { const ag = performance.now(); if (!meio && (ag - sEm > ritmo * 1000 || Math.hypot(p.x - sP.x, p.z - sP.z) > 9 || Math.abs(h - sH) > .05)) { sEm = ag; sP.copy(p); sH = h; sol.shadow.needsUpdate = true; } }
    return noite;
  }
  function anima(t) {
    relogio.value = t;
    for (const sp of chamas) { const u = sp.userData, k = (t * .85 * u.v + u.f) % 1, e = (1 - k) * 1.05 + .22; sp.position.set(u.x * (1 - k * .7) + Math.sin(t * 3.1 + u.f * 9) * .06 * k, .5 + k * 1.75, u.z * (1 - k * .7)); sp.scale.set(e * 1.25, e * 1.75, 1); sp.material.opacity = Math.min(1, k * 7) * Math.pow(1 - k, .8); }
    for (const f of faiscas) { f.par.forEach(([f0, v, a, q], i) => { const k = (t * v + f0) % 1, w = q * (.12 + k * .5); f.pos[i * 3] = Math.cos(a + k * 3) * w; f.pos[i * 3 + 1] = .6 + k * 3.4; f.pos[i * 3 + 2] = Math.sin(a + k * 3) * w; }); f.at.needsUpdate = true; }
    for (const f of fogos) { f.fogo.visible = f.aceso; f.luz.intensity = f.aceso ? f.base * (.85 + .1 * Math.sin(t * 13) + .08 * Math.sin(t * 7.1)) : 0; }
  }
  cena.add(variosLampioes(detalhados));
  contato();
  juntar(cena, new Set([carro.g, domo, ...serras.map((q) => q[0]), ...fogos.map((f) => f.g)]));
  return { ramo, tx, mat, trechos, ipes: tIpes.flatMap((e) => e.lista), franja: mFranja, solidos, alcance: troca.alcance, troca, sol: ceu.sol.value, casas, carro, sombra: (n) => { sol.shadow.mapSize.set(n, n); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } }, bancada, porta, redes, fogos, luz, ritmo: (v) => { ritmo = v; }, refaz: () => { sEm = -1e9; sol.shadow.needsUpdate = true; }, penumbra: (v) => { pen = v; }, aurora: (v) => { aur = v; }, escurece: (v) => { esc = v; }, anima, noite: () => ceu.noite.value, claridade: () => Math.min(1.25, .16 + hemi.intensity * .3 + sol.intensity * .07) , poe };
}
