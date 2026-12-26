// O fogareiro da vó, a panela do remédio e a brasa que você sopra.
// (pedido do Juan) os objetos importantes em 3D, feitos no Meshy: a forma e a pintura do fogareiro vieram de lá (modelos/fogareiro.glb).
// (ideia da IA, sem o sim do Juan) Pra que serve cada parte: os pés curtos deixam o calor longe do assoalho de madeira, os três dentes seguram a panela, e o bico é por onde
// se sopra a brasa sem queimar o rosto. Tudo da mesma mão, a da Oleira. A fuligem é de anos de cozinha.
// A brasa, a panela, a água, a folha e o fogo são feitos aqui, porque mudam enquanto você joga.
import * as T from '../lib/three.js';
import { fazFolha } from './planta.js';
export const FOGAREIRO = {
  brasa: { quantas: 46, raio: .226, alto: .212, tam: .036 },   // o leito de carvão dentro do barro, em metros
  agua: { y: .379, raio: .168, crua: 0x4d4e34, pronta: 0x2b3409 }, // a água começa clara e vai pegando a cor da folha
  bolhas: 14, fagulhas: 14,
};
const V2 = (l) => l.map(([r, y]) => new T.Vector2(r, y)), lim = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;

// a rachadura da brasa: um desenho de células que repete sem emenda. Claro na rachadura, escuro no miolo
function rachado() {
  const L = 128, c = document.createElement('canvas'); c.width = c.height = L; const g = c.getContext('2d'), im = g.createImageData(L, L), P = Array.from({ length: 24 }, (_, i) => [(i * 47.3 + (i * i * 13) % 31) % L, (i * 83.7 + (i * i * 7) % 43) % L]), volta = (d) => { d = Math.abs(d); return Math.min(d, L - d); };
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { let a = 1e9, b = 1e9; for (const [u, v] of P) { const d = Math.hypot(volta(x - u), volta(y - v)); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const k = 1 - lim((b - a) / 9, 0, 1), v = 255 * lim(.13 + .87 * k * k + .1 * Math.sin(x * .7 + y * 1.3) * Math.sin(y * .9 - x * .4), 0, 1), i = (y * L + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 1); return t;
}
// os pedaços de carvão, juntos numa malha só. aBrasa: quanto esquenta, o passo do tremor e o quanto tá perto do bico (é ali que acende primeiro)
function carvoes() {
  const B = FOGAREIRO.brasa, partes = [];
  for (let i = 0; i < B.quantas; i++) {
    const a = i * 2.39996, r = B.raio * Math.sqrt((i + .5) / B.quantas), k = r / B.raio, g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, n = p.count, dado = new Float32Array(n * 3), cor = new Float32Array(n * 3), e = B.tam * (.82 + (i * 13 % 7) * .06);
    for (let q = 0; q < n; q++) { const x = p.getX(q), y = p.getY(q), z = p.getZ(q), d = 1 + .2 * Math.sin(x * 3.1 + i) + .16 * Math.sin(y * 4.3 + i * 2.1) + .14 * Math.sin(z * 3.7 + i * .7); p.setXYZ(q, x * d * e, y * d * e * .74, z * d * e * (1 + (i % 3) * .18)); }
    g.rotateX(i * 1.3); g.rotateY(i * 2.1); g.computeVertexNormals(); g.translate(Math.sin(a) * r, B.alto + k * k * .034 + (i * 7 % 5) * .004, Math.cos(a) * r);
    const N = g.attributes.normal, bico = lim((Math.cos(a) * r / B.raio + .1) / 1.1, 0, 1); for (let q = 0; q < n; q++) { dado.set([.78 + (i * 29 % 11) * .042, i * .37 % 1, bico], q * 3); const cinza = lim(N.getY(q), 0, 1) * (.35 + (i * 17 % 5) * .14), v = .03 + cinza * .1; cor.set([v * 1.04, v, v * .95], q * 3); }
    g.setAttribute('aBrasa', new T.BufferAttribute(dado, 3)); g.setAttribute('color', new T.BufferAttribute(cor, 3)); partes.push(g);
  }
  return T.mergeGeometries(partes);
}

export function fazFogareiro(tx, mat) {
  const o = new T.Group(), corpo = new T.Group(); o.add(corpo);
  const me = (g, m, pai, x = 0, y = 0, z = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.receiveShadow = true; pai.add(q); return q; };
  const luz = (map, cor, op = 0) => new T.Sprite(new T.SpriteMaterial({ map, color: cor, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: op }));
  // o de código: segura o lugar até o arquivo chegar, e fica se ele faltar. O bico aponta pro +z
  { const m = Object.assign(mat.barro.clone(), { side: T.DoubleSide }); me(new T.LatheGeometry(V2([[0, .06], [.13, .07], [.23, .13], [.29, .22], [.3, .3], [.27, .31], [.255, .3], [.24, .22], [.18, .14], [0, .11]]), 30), m, corpo);
    for (const a of [1.047, -1.047, 3.142]) { const d = me(new T.CylinderGeometry(.03, .045, .12, 8), m, corpo, Math.sin(a) * .24, .31, Math.cos(a) * .24); d.rotation.set(-Math.cos(a) * .3, 0, Math.sin(a) * .3); }
    for (const a of [.9, -.9, 2.3, -2.3]) me(new T.CylinderGeometry(.045, .05, .1, 8), m, corpo, Math.sin(a) * .2, .05, Math.cos(a) * .2); me(new T.CylinderGeometry(.036, .036, .16, 12, 1, true), m, corpo, 0, .17, .3).rotation.x = Math.PI / 2; }
  // a brasa: acende pela rachadura, perto do bico primeiro, e o calor espalha pro miolo
  const U = { uCalor: { value: 0 }, uSopra: { value: 0 }, uT: { value: 0 } }, mBrasa = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: 0xffffff, emissiveMap: rachado() });
  mBrasa.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aBrasa; varying vec3 vBrasa;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBrasa = aBrasa;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCalor, uSopra, uT; varying vec3 vBrasa;').replace('#include <emissivemap_fragment>', `{ float racha = texture2D( emissiveMap, vEmissiveMapUv ).r, q = clamp( uCalor * vBrasa.x + uSopra * vBrasa.z * .3 + .06 * uCalor * sin( uT * 7. + vBrasa.y * 40. ), 0., 1.12 ), e = smoothstep( 1. - q, 1.32 - q, racha );
      totalEmissiveRadiance = mix( vec3( .62, .03, 0. ), vec3( 1., .4, .07 ), e * q ) * e * ( .35 + 2.3 * q * q ); }`); };
  me(carvoes(), mBrasa, o); const fundo = luz(tx.brilho, 0xff6a20); fundo.position.y = .27; fundo.scale.set(.62, .4, 1); o.add(fundo);
  // a panela: bojo arredondado que assenta nos três dentes, beiço, duas alças, e o fundo escuro de fogo
  const panela = new T.Group(); o.add(panela);
  { const m = Object.assign(mat.cer.clone(), { vertexColors: true }), g = new T.LatheGeometry(V2([[0, .268], [.055, .268], [.11, .284], [.158, .316], [.184, .354], [.183, .378], [.175, .391], [.185, .403], [.189, .41], [.183, .415], [.172, .405], [.167, .39], [.17, .364], [.148, .33], [.1, .3], [0, .287]]), 44), p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), k = mix(.34, 1.15, lim((p.getY(i) - .27) / .11 + .16 * Math.sin(a * 3 + 1) + .1 * Math.sin(a * 7), 0, 1)); c.set([k * 1.02, k * .98, k * .94], i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); me(g, m, panela);
    for (const s of [-1, 1]) { const q = me(new T.TorusGeometry(.025, .0085, 7, 14, Math.PI), mat.barro, panela, s * .183, .372, 0); q.rotation.set(Math.PI / 2, 0, -s * Math.PI / 2); }
    const pau = me(new T.CylinderGeometry(.0065, .009, .34, 7), mat.madeira, panela, -.115, .455, -.1); pau.rotation.set(-.5, 0, .72); }   // a colher de pau encostada na beira
  const A = FOGAREIRO.agua, mAgua = new T.MeshStandardMaterial({ color: A.crua, roughness: .12 }), crua = new T.Color(A.crua), pronta = new T.Color(A.pronta), agua = me(new T.CircleGeometry(A.raio, 32), mAgua, panela, 0, A.y); agua.rotation.x = -Math.PI / 2;
  // a folha que você buscou, boiando
  const folha = new T.Group(), f = fazFolha(); f.rotation.x = -Math.PI / 2; f.position.z = .085; folha.add(f); folha.position.y = A.y + .006; panela.add(folha);
  const bolhas = new T.InstancedMesh(new T.SphereGeometry(1, 9, 5, 0, 6.283, 0, 1.571), new T.MeshStandardMaterial({ color: 0xb9b586, roughness: .08 }), FOGAREIRO.bolhas), M = new T.Matrix4(); panela.add(bolhas); bolhas.frustumCulled = false;
  const poe = (x, y, z) => new T.Vector3(x, y, z), roda = new T.Quaternion();
  const chamas = Array.from({ length: 8 }, (_, i) => { const s = luz(tx.fogo, 0xffb060); s.a = (i + .5) / 8 * 6.283; o.add(s); return s; });
  const vapor = Array.from({ length: 9 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tx.suave, color: 0xe8e2d4, transparent: true, depthWrite: false, fog: false, opacity: 0 })); s.f = i / 9; o.add(s); return s; });
  const fagulhas = Array.from({ length: FOGAREIRO.fagulhas }, () => { const s = luz(tx.brilho, 0xffc070); s.vida = 0; s.visible = false; o.add(s); return s; }); let falta = 0;

  // e: { t, calor, agua, sopra, alta, folha } — calor e agua de 0 a 1; alta: quanto a chama passou do ponto; folha: 0 sem folha, ou o tamanho dela
  o.passo = (dt, e) => {
    const c = e.calor, B = FOGAREIRO.brasa; U.uCalor.value = .14 + c * .88; U.uSopra.value = mix(U.uSopra.value, e.sopra ? 1 : 0, Math.min(1, dt * 9)); U.uT.value = e.t; fundo.material.opacity = (.05 + c * c * .5) * (1 + .1 * Math.sin(e.t * 11));
    chamas.forEach((s, i) => { const k = (e.t * (1.5 + i % 3 * .2) + i * .37) % 1, h = .05 + e.alta * .3, lado = .03 * Math.sin(e.t * 9 + i * 2); s.position.set(Math.sin(s.a) * .214 + lado * e.alta, .27 + k * h, Math.cos(s.a) * .214); s.scale.set(.09 + e.alta * .1, .13 + e.alta * .34, 1); s.material.opacity = Math.sin(Math.min(1, k * 1.2 + .1) * Math.PI) * lim((c - .34) * 1.5, 0, 1); s.visible = s.material.opacity > .01; });
    vapor.forEach((s) => { const k = (e.t * .3 + s.f) % 1; s.position.set(Math.sin(k * 5 + s.f * 9) * .07, A.y + .05 + k * .7, Math.cos(k * 4 + s.f * 7) * .06); s.scale.setScalar(.1 + k * .42); s.material.opacity = Math.sin(k * Math.PI) * .2 * lim(e.agua * 1.6 - .2, 0, 1); s.visible = s.material.opacity > .005; });
    if (e.sopra && c > .2 && (falta -= dt) <= 0) { falta = .05; const s = fagulhas.find((q) => q.vida <= 0); if (s) { const a = (Math.random() - .5) * 2.4, r = .2 + Math.random() * .03; s.vida = s.toda = .5 + Math.random() * .5; s.position.set(Math.sin(a) * r, .29, Math.cos(a) * r); s.v = poe((Math.random() - .5) * .25, .5 + Math.random() * .5, (Math.random() - .5) * .25); s.scale.setScalar(.014 + Math.random() * .014); } }
    for (const s of fagulhas) { s.visible = (s.vida -= dt) > 0; if (s.visible) { s.v.x += Math.sin(e.t * 13 + s.toda * 90) * dt * 1.4; s.position.addScaledVector(s.v, dt); s.material.opacity = s.vida / s.toda; } }
    mAgua.color.lerpColors(crua, pronta, lim(e.agua * 1.15, 0, 1)); folha.visible = e.folha > 0; if (folha.visible) { folha.scale.setScalar(e.folha); folha.rotation.y = .5 + e.t * .09 + Math.sin(e.t * .8) * .06 * (1 + e.agua * 2); folha.position.y = A.y + .006 + Math.sin(e.t * 2.1) * .0014 * (1 + e.agua * 3); f.traverse((q) => { if (q.isMesh) { q.material.color.setRGB(mix(1, .5, e.agua), mix(1, .48, e.agua), mix(1, .3, e.agua)); q.material.emissiveIntensity = mix(.4, .06, e.agua); } }); }
    for (let i = 0; i < FOGAREIRO.bolhas; i++) { const passo = e.t * (1.1 + (i * 7 % 5) * .22) + i * .618, k = passo % 1, vez = Math.floor(passo), a = i * 2.4 + vez * 1.7, r = A.raio * .86 * Math.sqrt((i * .37 + vez * .29) % 1), ativa = i / FOGAREIRO.bolhas < (e.agua - .25) * 1.35 ? 1 : 0, tam = ativa * .017 * (.6 + (i % 4) * .2) * Math.sin(Math.min(1, k * 1.25) * Math.PI * .5) * (k > .86 ? 0 : 1) * lim(e.agua * 1.3, .3, 1); bolhas.setMatrixAt(i, M.compose(poe(Math.sin(a) * r, A.y + .001, Math.cos(a) * r), roda, poe(tam + 1e-5, tam * .8 + 1e-5, tam + 1e-5))); }
    bolhas.instanceMatrix.needsUpdate = true; panela.position.x = e.agua > .5 ? Math.sin(e.t * 37) * .0025 * e.agua : 0; panela.rotation.z = e.agua > .5 ? Math.sin(e.t * 29) * .006 * e.agua : 0;
  };
  o.pronto = new T.GLTFLoader().loadAsync('modelos/fogareiro.glb').then((a) => { let m = null; a.scene.traverse((q) => { if (q.isMesh && !m) m = q; }); m.material.metalness = 0; m.material.map.anisotropy = 4; m.receiveShadow = true; o.remove(corpo); o.add(m); return true; }).catch((e) => { console.warn('fogareiro: fica o de código', e); return false; });
  o.passo(0, { t: 0, calor: 0, agua: 0, sopra: false, alta: 0, folha: 0 }); return o;
}
