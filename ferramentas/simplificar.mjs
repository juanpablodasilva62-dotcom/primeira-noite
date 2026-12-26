// Tira triângulo de um modelo sem desmanchar a pintura: serve pra objeto que aparece muitas vezes (lampião) ou que se vê de longe.
//
// Uso:  MESHOPT=/caminho/node_modules/meshoptimizer/index.js node ferramentas/simplificar.mjs entrada.glb saida.glb 4000,900
//
// Cada número vira uma malha própria no arquivo (nivel1, nivel2…), todas com a mesma pintura: a cheia pra perto, a leve pra longe.
// Depois disso é que passa no preparar_objeto.py, que põe no tamanho certo e reduz as imagens.
// Precisa do meshoptimizer (MIT, de graça): npm i meshoptimizer numa pasta qualquer, fora do jogo. O jogo não usa ele.
import fs from 'node:fs';
const { MeshoptSimplifier: S } = await import(process.env.MESHOPT || 'meshoptimizer'); await S.ready;
const [entrada, saida, lista = '4000'] = process.argv.slice(2);
if (!saida) { console.log('faltou: entrada.glb saida.glb 4000,900'); process.exit(1); }
const d = fs.readFileSync(entrada), n = d.readUInt32LE(12), g = JSON.parse(d.subarray(20, 20 + n)), bin = d.subarray(20 + n + 8);
const TIPO = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, QTD = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const le = (i) => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], C = TIPO[a.componentType], q = QTD[a.type], b = C.BYTES_PER_ELEMENT, passo = v.byteStride || b * q, ini = (v.byteOffset || 0) + (a.byteOffset || 0), r = new C(a.count * q);
  for (let k = 0; k < a.count; k++) for (let c = 0; c < q; c++) { const o = ini + k * passo + c * b; r[k * q + c] = C === Float32Array ? bin.readFloatLE(o) : C === Uint32Array ? bin.readUInt32LE(o) : C === Uint16Array ? bin.readUInt16LE(o) : bin[o]; } return r; };
const p = g.meshes[0].primitives[0], P = le(p.attributes.POSITION), N = le(p.attributes.NORMAL), U = le(p.attributes.TEXCOORD_0), I = Uint32Array.from(le(p.indices)), nv = P.length / 3;
// malha com esqueleto: o osso e o peso de cada ponto vão junto (o vestir_esqueleto.py usa)
const OSSO = ['JOINTS_0', 'WEIGHTS_0'].filter((n) => n in p.attributes).map((n) => [n, g.accessors[p.attributes[n]], le(p.attributes[n])]);
// o que não pode mudar muito: a direção da superfície e o lugar na pintura
// e, em rosto que fala, o quanto o ponto anda quando a boca abre (_BOCA) o ponto que não pode sumir (_TRAVA) e onde a curva tem que ficar mais lisa (_FINO): quem põe os três é o dar_rosto.py
const B = '_BOCA' in p.attributes ? le(p.attributes._BOCA) : null, trava = '_TRAVA' in p.attributes ? Uint8Array.from(le(p.attributes._TRAVA)) : null, fino = '_FINO' in p.attributes ? le(p.attributes._FINO) : null, q = B ? 8 : 5;
const extra = new Float32Array(nv * q); for (let i = 0; i < nv; i++) { extra.set(fino ? N.subarray(i * 3, i * 3 + 3).map((v) => v * fino[i]) : N.subarray(i * 3, i * 3 + 3), i * q); extra.set(U.subarray(i * 2, i * 2 + 2), i * q + 3); if (B) extra.set(B.subarray(i * 3, i * 3 + 3), i * q + 5); }
const partes = [], views = [], acc = [], meshes = []; let tam = 0;
const view = (b, alvo) => { while (tam % 4) { partes.push(Buffer.alloc(1)); tam++; } const v = { buffer: 0, byteOffset: tam, byteLength: b.length }; if (alvo) v.target = alvo; partes.push(b); tam += b.length; views.push(v); return views.length - 1; };
const guarda = (arr, type, componentType, alvo, lim) => { const a = { bufferView: view(Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), alvo), componentType, count: arr.length / QTD[type], type }; if (lim) { a.min = [0, 1, 2].map((c) => { let m = Infinity; for (let i = c; i < arr.length; i += 3) m = Math.min(m, arr[i]); return m; }); a.max = [0, 1, 2].map((c) => { let m = -Infinity; for (let i = c; i < arr.length; i += 3) m = Math.max(m, arr[i]); return m; }); } acc.push(a); return acc.length - 1; };
lista.split(',').map(Number).forEach((alvo, k) => {
  const [ni, erro] = S.simplifyWithAttributes(I, P, 3, extra, q, [.35, .35, .35, .6, .6, ...(B ? [4, 4, 4] : [])], trava, alvo * 3, .2, ['Prune']);
  const novo = new Map(), idx = new Uint32Array(ni.length); ni.forEach((v, i) => { if (!novo.has(v)) novo.set(v, novo.size); idx[i] = novo.get(v); });
  const m = novo.size, pos = new Float32Array(m * 3), nor = new Float32Array(m * 3), uv = new Float32Array(m * 2);
  for (const [v, i] of novo) { pos.set(P.subarray(v * 3, v * 3 + 3), i * 3); nor.set(N.subarray(v * 3, v * 3 + 3), i * 3); uv.set(U.subarray(v * 2, v * 2 + 2), i * 2); }
  meshes.push({ name: `nivel${k + 1}`, primitives: [{ attributes: { POSITION: guarda(pos, 'VEC3', 5126, 34962, true), NORMAL: guarda(nor, 'VEC3', 5126, 34962), TEXCOORD_0: guarda(uv, 'VEC2', 5126, 34962), ...Object.fromEntries(OSSO.map(([n, a, d]) => { const r = new d.constructor(m * 4); for (const [v, i] of novo) r.set(d.subarray(v * 4, v * 4 + 4), i * 4); return [n, guarda(r, 'VEC4', a.componentType, 34962)]; })), ...(B ? { _BOCA: (() => { const r = new Float32Array(m * 3); for (const [v, i] of novo) r.set(B.subarray(v * 3, v * 3 + 3), i * 3); return guarda(r, 'VEC3', 5126, 34962); })() } : {}) }, indices: guarda(idx, 'SCALAR', 5125, 34963), material: p.material }] });
  console.log(`nivel${k + 1}: ${I.length / 3} -> ${idx.length / 3} triângulos, ${m} vértices, desvio ${(erro * 100).toFixed(2)}% do tamanho`);
});
g.images = (g.images || []).map((im) => { const v = g.bufferViews[im.bufferView]; return { ...im, bufferView: view(bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength)) }; });
Object.assign(g, { meshes, accessors: acc, bufferViews: views, nodes: meshes.map((m, i) => ({ name: m.name, mesh: i })), scenes: [{ nodes: meshes.map((_, i) => i) }], scene: 0 });
while (tam % 4) { partes.push(Buffer.alloc(1)); tam++; } g.buffers = [{ byteLength: tam }];
let js = Buffer.from(JSON.stringify(g)); if (js.length % 4) js = Buffer.concat([js, Buffer.alloc(4 - js.length % 4, 32)]);
const cab = Buffer.alloc(12); cab.write('glTF'); cab.writeUInt32LE(2, 4); cab.writeUInt32LE(28 + js.length + tam, 8);
const bloco = (t, l) => { const b = Buffer.alloc(8); b.writeUInt32LE(l, 0); b.write(t, 4, 'latin1'); return b; };
fs.writeFileSync(saida, Buffer.concat([cab, bloco('JSON', js.length), js, bloco('BIN\0', tam), ...partes]));
