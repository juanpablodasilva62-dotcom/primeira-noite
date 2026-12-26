// A planta do remédio: um pé de cannabis em 3D de verdade, com a flor no topo.
// (pedido do Juan) "eu quero que você use o Meshy pra fazer a maconha, muito bonita, muito realista": o pé (modelos/planta.glb) e a folha que ele leva
// (modelos/folha.glb) vieram do Meshy, forma e pintura. Aqui eles só ganham o que o jogo pede: fechar e abrir, acender sozinhos e perder a folha colhida.
// Enquanto o arquivo não chega (ou se faltar), fica o pé montado folha por folha no código, que é a reserva.
import * as T from '../lib/three.js';
const mix = (a, b, k) => a + (b - a) * k, lim = (v, a, b) => Math.min(b, Math.max(a, v));
export const PLANTA = {
  altura: .95,        // o pé de código, do chão à ponta da flor, em metros (o do Meshy já vem com 1,10 no arquivo)
  brilho: [.45, 1],   // quanto o pé de código acende sozinho: fechado, aberto
  luz: [.4, .85],     // o mesmo pro pé do Meshy
  deFora: .22,        // quanto o pé do Meshy pega de luz de fora: com 1, a luz dele mesmo e o lampião do mascarado lavavam o desenho da folha e da flor
  lume: { altura: 1.8, forca: [8, 16], alcance: 8 }, // a luz que ele joga no chão em volta (fechado, aberto). Mora acima da ponta: dentro da flor, queimava ela de branco
  colhida: .5,        // depois de colhida a folha, o pé acende só isso do que acendia
  // fechado, o pé do Meshy cai como guarda-chuva: do talo pra fora, cada palmo de folha dobra mais um pouco pra baixo
  cai: { raio: .05, dobra: 3.6, maximo: 1.45 }, // a partir de que distância do talo (m), quantos radianos por metro, e o teto da dobra
  naMao: { brilho: .5 }, // quanto a folha colhida acende na mão
};
const leitor = new T.GLTFLoader(); let arquivos = null;
const carrega = () => (arquivos ||= Promise.all(['modelos/planta.glb', 'modelos/folha.glb'].map((a) => leitor.loadAsync(a))));
const malhaDe = (arq) => { let m = null; arq.scene.traverse((q) => { if (q.isMesh && !m) m = q; }); return m; };
// a pintura do Meshy acende com a própria cor (de noite a planta é a luz do lugar), sem brilho de metal
const acende = (mat, quanto) => { if (mat.map) mat.map.anisotropy = 4; Object.assign(mat, { metalness: 0, roughness: .82, emissive: new T.Color(.82, 1, .6), emissiveMap: mat.map, emissiveIntensity: quanto }); return mat; };

// a pintura de um folíolo: u atravessa (0 e 1 são as beiradas, .5 a nervura), v vai da base à ponta
function pinta() {
  const c = document.createElement('canvas'), L = c.width = 64, A = c.height = 256, g = c.getContext('2d');
  const cor = g.createLinearGradient(0, A, 0, 0); cor.addColorStop(0, '#2c6b22'); cor.addColorStop(.5, '#479632'); cor.addColorStop(1, '#3a842c'); g.fillStyle = cor; g.fillRect(0, 0, L, A);
  const lado = g.createLinearGradient(0, 0, L, 0); lado.addColorStop(0, 'rgba(14,52,12,.45)'); lado.addColorStop(.5, 'rgba(130,205,95,.2)'); lado.addColorStop(1, 'rgba(14,52,12,.45)'); g.fillStyle = lado; g.fillRect(0, 0, L, A);
  g.lineCap = 'round'; g.strokeStyle = 'rgba(205,240,150,.85)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(L / 2, A); g.lineTo(L / 2, 3); g.stroke();
  g.lineWidth = 1.1; g.strokeStyle = 'rgba(190,232,138,.5)'; for (let i = 1; i < 13; i++) { const y = A - i * 19; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(L / 2, y); g.lineTo(L / 2 + s * 30, y - 15); g.stroke(); } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

// um folíolo: nasce na origem e cresce em +Y, largura em X, face de cima em +Z. Serrilhado na malha, dobrado em V na nervura e caindo pra ponta
function foliolo(C, W, cai, dobra, tom, dentes = 8) {
  const n = dentes * 2, pos = [], uv = [], cor = [], idx = [], arco = (t) => [C * (cai ? Math.sin(cai * t) / cai : t), -C * (cai ? (1 - Math.cos(cai * t)) / cai : 0)];
  for (let i = 0; i <= n; i++) { const ponta = i % 2 === 1, t = i / n, tm = Math.min(1, (i + (ponta ? .6 : 0)) / n); // a ponta do dente vai pra frente, como serra
    const w = W * Math.pow(Math.sin(Math.PI * Math.pow(t, .7)), .9) * (ponta ? 1 : .72), [y, z] = arco(t), [ym, zm] = arco(tm), ny = Math.sin(cai * tm), nz = Math.cos(cai * tm), h = w * dobra;
    pos.push(-w, ym + ny * h, zm + nz * h, 0, y, z, w, ym + ny * h, zm + nz * h); uv.push(0, t, .5, t, 1, t); for (let q = 0; q < 3; q++) cor.push(tom[0], tom[1], tom[2]); }
  for (let i = 0; i < n; i++) { const a = i * 3, b = a + 3; idx.push(a, a + 1, b + 1, a, b + 1, b, a + 1, a + 2, b + 2, a + 1, b + 2, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); g.setIndex(idx); return g;
}
// cilindro com a cor nos vértices e a pintura parada num ponto claro (serve de talo e de cabinho)
function vara(r0, r1, comp, lados, tom) { const g = new T.CylinderGeometry(r1, r0, comp, lados, 1, true).translate(0, comp / 2, 0), n = g.attributes.position.count, cor = [], uv = g.attributes.uv; for (let i = 0; i < n; i++) { cor.push(tom[0], tom[1], tom[2]); uv.setXY(i, .5, .04); } g.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); g.deleteAttribute('normal'); return g; }

// o leque: [ângulo, tamanho] de cada folíolo. O do meio é o maior; os de fora são pequenos e apontam pra trás
const LEQUE = { 7: [[0, 1], [.5, .88], [-.5, .88], [1.02, .64], [-1.02, .64], [1.62, .36], [-1.62, .36]], 5: [[0, 1], [.56, .82], [-.56, .82], [1.2, .5], [-1.2, .5]], 3: [[0, 1], [.7, .7], [-.7, .7]], 1: [[0, 1]] };
// uma folha inteira: o cabinho sai da origem em +Y e o leque abre na ponta dele, com a face de cima em +Z. k: 0 fechada, 1 aberta
function leque(n, C, k, tom, cabo = .55, quebra = mix(-1.05, -.5, k)) {
  const P = C * cabo, partes = [vara(C * .017, C * .012, P, 5, [tom[0] * .8, tom[1] * .95, tom[2] * .7])];
  for (const [a, c] of LEQUE[n]) { const g = foliolo(C * c, C * c * .105, mix(1.35, .5, k) + Math.abs(a) * .22, mix(.95, .3, k), tom); g.rotateX(quebra - Math.abs(a) * .1); g.rotateZ(a * mix(.2, 1, k)); g.translate(0, P, 0); partes.push(g); }
  const g = T.mergeGeometries(partes); g.computeVertexNormals(); return g;
}
// põe a folha no talo: nasce na altura h, virada pro lado th, com o cabinho subindo (aberta) ou caído (fechada)
const noTalo = (g, h, th, k, raio) => g.rotateX(-(Math.PI / 2 - mix(-.45, .78, k))).translate(0, h, -raio).rotateY(th);

// o pé de código (a reserva): devolve { o, abre(k, colhida), colhe(sim), mat }
function peDeCodigo() {
  const tx = pinta(), o = new T.Group(), A = PLANTA.altura;
  const mat = new T.MeshLambertMaterial({ map: tx, vertexColors: true, side: T.DoubleSide, emissive: 0x8fc048, emissiveMap: tx, emissiveIntensity: PLANTA.brilho[0] });
  // as folhas, de baixo pra cima: aos pares, cada par cruzado com o de baixo; pra cima vão ficando menores e com menos pontas
  const NOS = [[.1, 7, .2, 0], [.2, 7, .215, 1.571], [.3, 7, .2, .35], [.4, 7, .18, 1.92], [.49, 7, .155, .7], [.57, 5, .13, 2.27], [.64, 5, .105, 1.05], [.7, 3, .08, 2.6]].map(([h, n, C, th]) => [h * A, n, C * A, th]);
  const colhida = 2; // a folha que ele leva sai do terceiro par
  const monta = (k, soUma) => { const l = []; NOS.forEach(([h, n, C, th], i) => { for (const lado of [0, 1]) { const minha = i === colhida && lado === 0; if (!!soUma !== minha) continue; const v = .86 + ((i * 7 + lado * 3) % 5) * .05 + i * .02, tom = [v * (.95 + i * .02), v, v * .9]; l.push(noTalo(leque(n, C * (lado ? .94 : 1), k, tom), h, th + lado * Math.PI + (lado ? .12 : 0), k, .008)); } }); return T.mergeGeometries(l); };
  const folhagem = (soUma) => { const g = monta(1, soUma), f = monta(0, soUma); g.morphAttributes.position = [f.attributes.position]; g.morphAttributes.normal = [f.attributes.normal]; const m = new T.Mesh(g, mat); m.morphTargetInfluences = [1]; m.frustumCulled = false; return m; };
  const folhas = folhagem(false), levada = folhagem(true); o.add(folhas, levada);
  // o talo: fino, com um balanço de leve, mais escuro no pé
  { const g = new T.CylinderGeometry(.0045 * A / .95, .013 * A / .95, A * .8, 7, 8, true).translate(0, A * .4, 0), p = g.attributes.position, cor = [], uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / (A * .8); p.setX(i, p.getX(i) + Math.sin(t * 5) * .006); p.setZ(i, p.getZ(i) + Math.sin(t * 3.3 + 1) * .005); const v = mix(.5, .85, t); cor.push(v * 1.02, v * .92, v * .62); uv.setXY(i, .5, .04); } g.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); g.computeVertexNormals(); o.add(new T.Mesh(g, mat)); }
  // a flor: um cacho de cálices pontudos em espiral, verde-claro, com folhinha de uma ponta só saindo no meio e os pelos cor de âmbar enrolando pra fora
  const bagos = [], pelos = [], folhinhas = [], cacho = (y0, alt, larg, quantos, th0, fora = 0) => { const ox = Math.sin(th0) * fora, oz = Math.cos(th0) * fora;
    for (let i = 0; i < quantos; i++) { const t = (i + .5) / quantos, a = th0 + i * 2.39996, r = larg * Math.pow(Math.sin(Math.PI * Math.pow(t, .6)), .8) * (.8 + (i * 37 % 10) * .025), y = y0 + alt * t, tam = larg * mix(.27, .17, t) * (.85 + (i * 13 % 7) * .05);
      const b = new T.SphereGeometry(tam, 6, 4), p = b.attributes.position, cor = [], v = .78 + (i * 29 % 9) * .035, roxo = (i * 17 % 11) === 0 ? .85 : 1;
      for (let q = 0; q < p.count; q++) { const u = p.getY(q) / tam, fino = u > 0 ? Math.pow(Math.max(0, 1 - u), .55) : 1; p.setXYZ(q, p.getX(q) * fino * .85, u > 0 ? u * tam * 2.1 : u * tam * .8, p.getZ(q) * fino * .85); const claro = mix(.72, 1.2, Math.max(0, Math.min(1, u * .6 + .45))); cor.push(.6 * v * claro, .84 * v * claro * roxo, .34 * v * claro / roxo); }
      b.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); b.deleteAttribute('uv'); b.deleteAttribute('normal'); b.rotateX(.95 - t * .7); b.rotateY(a); b.translate(ox + Math.sin(a) * r, y, oz + Math.cos(a) * r); bagos.push(b);
      for (let q = 0; q < 2; q++) { if ((i * 5 + q * 3) % 4 === 0) continue; const lado = q ? .6 : -.5, c = new T.CatmullRomCurve3([0, 1, 2, 3].map((n) => { const u = n / 3, aa = a + lado * u, rr = r + tam * (.4 + u * 2.1); return new T.Vector3(ox + Math.sin(aa) * rr, y + tam * (1.1 + u * 1.5 - u * u * 1.2), oz + Math.cos(aa) * rr); })); pelos.push(new T.TubeGeometry(c, 4, tam * .055, 3, false)); }
      if (i % 4 === 1 && t < .9) { const f = foliolo(larg * mix(2.3, 1.3, t), larg * .22, .9, .4, [1.05, 1.12, .85], 5); f.computeVertexNormals(); f.rotateX(-(Math.PI / 2 - mix(.35, .95, t))); f.translate(0, 0, -r * .5).rotateY(a + Math.PI).translate(ox, y, oz); folhinhas.push(f); } } };
  cacho(A * .73, A * .27, A * .05, 120, 0); cacho(A * .655, A * .075, A * .024, 12, 1.05 + 1.2, A * .016); cacho(A * .585, A * .065, A * .021, 10, 2.27 - 1.2, A * .016); cacho(A * .505, A * .05, A * .017, 7, .7 + 1.3, A * .015);
  const matFlor = new T.MeshLambertMaterial({ vertexColors: true, emissive: 0x6f9a34, emissiveIntensity: PLANTA.brilho[0] }), matPelo = new T.MeshLambertMaterial({ color: 0xf09a3e, emissive: 0xd06a1c, emissiveIntensity: .8 });
  { const g = T.mergeGeometries(bagos); g.computeVertexNormals(); o.add(new T.Mesh(g, matFlor)); o.add(new T.Mesh(T.mergeGeometries(pelos), matPelo)); o.add(new T.Mesh(T.mergeGeometries(folhinhas), mat)); }
  o.traverse((m) => { if (m.isMesh) m.castShadow = false; });
  const abre = (k, colhida) => { folhas.morphTargetInfluences[0] = levada.morphTargetInfluences[0] = 1 - k; mat.emissiveIntensity = matFlor.emissiveIntensity = mix(PLANTA.brilho[0], PLANTA.brilho[1], k) * (colhida ? PLANTA.colhida : 1); };
  return { o, mat, abre, colhe: (sim) => { levada.visible = !sim; }, mira: () => {}, some: () => { o.traverse((m) => { if (m.isMesh) m.geometry.dispose(); }); tx.dispose(); } };
}

// o pé do Meshy. No arquivo ele vem em peças: o corpo e as folhas grandes que já saíram soltas da malha (preparar_objeto.py separa).
// Uma dessas é a que ele colhe: a que estiver mais do lado de quem chega
function peDoMeshy(arqPe) {
  const o = new T.Group(), pecas = [], C = PLANTA.cai; let mat = null;
  arqPe.scene.traverse((q) => { if (q.isMesh) pecas.push(q); });
  for (const m of pecas) { const g = m.geometry, p = g.attributes.position, f = new Float32Array(p.count * 3); if (!mat) { mat = acende(m.material, PLANTA.luz[0]); mat.color.setScalar(PLANTA.deFora); } m.material = mat;
    // fechado: a mesma malha com tudo que sai do talo dobrado pra baixo (o comprimento da folha não muda, só a curva)
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), s = r - C.raio;
      if (s <= 0) { f[i * 3] = x; f[i * 3 + 1] = y; f[i * 3 + 2] = z; continue; }
      const sm = C.maximo / C.dobra, th = Math.min(s, sm) * C.dobra, resto = Math.max(0, s - sm), r2 = C.raio + Math.sin(th) / C.dobra + resto * Math.cos(th), y2 = Math.max(.012, y - (1 - Math.cos(th)) / C.dobra - resto * Math.sin(th));
      f[i * 3] = x / r * r2; f[i * 3 + 1] = y2; f[i * 3 + 2] = z / r * r2; }
    g.morphAttributes.position = [new T.BufferAttribute(f, 3)]; m.updateMorphTargets(); m.morphTargetInfluences[0] = 1; m.castShadow = false; g.computeBoundingSphere(); m.frustumCulled = true; } // são 60 mil triângulos: fora da vista não desenha (a esfera conta a planta aberta e a fechada)
  for (const m of pecas) o.add(m);
  // as folhas soltas, cada uma com o lado pra onde aponta (visto de cima)
  const soltas = pecas.filter((m) => /^solto/.test(m.name)).map((m) => { m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(new T.Vector3()); return { m, a: Math.atan2(c.x, c.z) }; });
  let levada = soltas[0] || null, colhida = false;
  const abre = (k, foi) => { for (const m of pecas) m.morphTargetInfluences[0] = 1 - k; mat.emissiveIntensity = mix(PLANTA.luz[0], PLANTA.luz[1], k) * (foi ? PLANTA.colhida : 1); };
  const mostra = () => { for (const q of soltas) q.m.visible = !(colhida && q === levada); };
  return { o, mat, abre, colhe: (sim) => { colhida = sim; mostra(); }, some: () => {},
    mira: (a) => { if (colhida || !soltas.length) return; const volta = (d) => Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); levada = soltas.reduce((m, q) => (volta(q.a - a) < volta(m.a - a) ? q : m)); } };
}

// O pé que o jogo usa. abre(k): 0 fechado, 1 aberto. colhe(true): some a folha que ele levou e o pé acende menos.
// mira(x, z): escolhe, das folhas soltas, a que tá mais do lado de quem chega: é ela que some quando ele colhe.
export function fazPlanta() {
  const o = new T.Group(); let pe = peDeCodigo(), k = 0; o.add(pe.o); o.colhida = false;
  o.abre = (v) => { k = v; pe.abre(k, o.colhida); };
  o.colhe = (sim) => { o.colhida = sim; pe.colhe(sim); pe.abre(k, sim); };
  o.mira = (x, z) => pe.mira(Math.atan2(x - o.position.x, z - o.position.z) - o.rotation.y + .4); // um pouco pra direita de quem chega, que é de onde vem a mão
  o.pronta = carrega().then(([a]) => { const novo = peDoMeshy(a); o.remove(pe.o); pe.some(); pe = novo; o.add(pe.o); o.doMeshy = true; pe.colhe(o.colhida); pe.abre(k, o.colhida); return true; }).catch((e) => { console.warn('planta: fica o pé de código', e); return false; });
  o.abre(0); return o;
}
// a folha que vai na mão: o cabinho passa na origem, de pé, e a folha abre em cima. É a do Meshy; a de código segura o lugar até ela chegar
export function fazFolha() {
  const o = new T.Group(), tx = pinta(), reserva = new T.Mesh(leque(7, .125, 1, [1, 1, .92], 1.45, -.12), new T.MeshLambertMaterial({ map: tx, vertexColors: true, side: T.DoubleSide, fog: false, emissive: 0x8fc048, emissiveMap: tx, emissiveIntensity: .55 }));
  reserva.position.y = -.05; o.add(reserva);
  carrega().then(([, b]) => { const m = malhaDe(b), f = new T.Mesh(m.geometry, acende(m.material.clone(), PLANTA.naMao.brilho)); f.material.fog = false; f.position.y = -.035; o.remove(reserva); reserva.geometry.dispose(); tx.dispose(); o.add(f); }).catch(() => {});
  return o;
}
