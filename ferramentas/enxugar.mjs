// Enxuga um modelo que já tá pronto pro jogo (uma ou várias peças, uma pintura só) sem mudar tamanho, eixo, nome das peças nem pintura:
// junta ponto repetido, tira triângulo onde não faz falta e põe o resto na ordem que a placa de vídeo lê mais depressa.
//
// Uso:  MESHOPT=/caminho/node_modules/meshoptimizer/index.js node ferramentas/enxugar.mjs entrada.glb saida.glb 32000 [900]
//
// O primeiro número é quantos triângulos a peça maior pode ter. O segundo (se vier) é o tamanho a partir do qual uma peça é mexida: as menores ficam como estão.
// Precisa do meshoptimizer (MIT, de graça): npm i meshoptimizer numa pasta qualquer, fora do jogo. O jogo não usa ele.
import fs from 'node:fs';
const { MeshoptSimplifier: S, MeshoptEncoder: E } = await import(process.env.MESHOPT || 'meshoptimizer'); await S.ready; await E.ready;
const [entrada, saida, alvo = '32000', menor = '900'] = process.argv.slice(2);
if (!saida) { console.log('faltou: entrada.glb saida.glb 32000'); process.exit(1); }
const d = fs.readFileSync(entrada), n = d.readUInt32LE(12), g = JSON.parse(d.subarray(20, 20 + n)), bin = d.subarray(20 + n + 8);
const LER = { 5120: ['readInt8', 1, 127], 5121: ['readUInt8', 1, 255], 5123: ['readUInt16LE', 2, 65535], 5125: ['readUInt32LE', 4, 1], 5126: ['readFloatLE', 4, 1] }, QTD = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const le = (i) => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], [f, b, div] = LER[a.componentType], q = QTD[a.type], passo = v.byteStride || b * q, ini = (v.byteOffset || 0) + (a.byteOffset || 0), r = new Float64Array(a.count * q);
  for (let k = 0; k < a.count; k++) for (let c = 0; c < q; c++) r[k * q + c] = bin[f](ini + k * passo + c * b) / (a.normalized ? div : 1); return r; };
const partes = [], views = [], acc = []; let tam = 0;
const view = (b, target, byteStride) => { while (tam % 4) { partes.push(Buffer.alloc(1)); tam++; } views.push({ buffer: 0, byteOffset: tam, byteLength: b.length, ...(target ? { target } : {}), ...(byteStride ? { byteStride } : {}) }); partes.push(b); tam += b.length; return views.length - 1; };
const guarda = (arr, count, type, componentType, target, mais = {}, passo) => { acc.push({ bufferView: view(Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), target, passo), componentType, count, type, ...mais }); return acc.length - 1; };
for (const malha of g.meshes) for (const p of malha.primitives) {
  const P = le(p.attributes.POSITION), N = le(p.attributes.NORMAL), U = le(p.attributes.TEXCOORD_0), I0 = le(p.indices), nv = P.length / 3, tri0 = I0.length / 3;
  if (Object.keys(p.attributes).length > 3) throw new Error('esta ferramenta é só pra objeto sem esqueleto: ' + Object.keys(p.attributes));
  // ponto repetido: mesmo lugar (0,1 mm), mesma pintura, mesma direção
  const mapa = new Map(), para = new Uint32Array(nv), fica = []; for (let i = 0; i < nv; i++) { const k = [P[i * 3] * 1e4, P[i * 3 + 1] * 1e4, P[i * 3 + 2] * 1e4, U[i * 2] * 4096, U[i * 2 + 1] * 4096, N[i * 3] * 6, N[i * 3 + 1] * 6, N[i * 3 + 2] * 6].map(Math.round).join(); let q = mapa.get(k); if (q === undefined) { q = fica.length; mapa.set(k, q); fica.push(i); } para[i] = q; }
  const m0 = fica.length, pos = new Float32Array(m0 * 3), extra = new Float32Array(m0 * 5); fica.forEach((v, i) => { for (let c = 0; c < 3; c++) { pos[i * 3 + c] = P[v * 3 + c]; extra[i * 5 + c] = N[v * 3 + c]; } extra[i * 5 + 3] = U[v * 2]; extra[i * 5 + 4] = U[v * 2 + 1]; });
  let I = Uint32Array.from(I0, (v) => para[v]); { const l = []; for (let i = 0; i < I.length; i += 3) if (I[i] !== I[i + 1] && I[i + 1] !== I[i + 2] && I[i] !== I[i + 2]) l.push(I[i], I[i + 1], I[i + 2]); I = Uint32Array.from(l); }
  let erro = 0; if (tri0 > +menor && tri0 > +alvo) [I, erro] = S.simplifyWithAttributes(I, pos, 3, extra, 5, [.3, .3, .3, .8, .8], null, +alvo * 3, .05, []);
  const [ordem, usados] = E.reorderMesh(I, true, false), un = usados, FP = new Float32Array(un * 3), FN = new Int8Array(un * 4), FU = new Uint16Array(un * 2);
  for (let v = 0; v < m0; v++) { const i = ordem[v]; if (i === 0xffffffff) continue; FP.set(pos.subarray(v * 3, v * 3 + 3), i * 3); for (let c = 0; c < 3; c++) FN[i * 4 + c] = Math.round(Math.max(-1, Math.min(1, extra[v * 5 + c])) * 127); for (let c = 0; c < 2; c++) FU[i * 2 + c] = Math.round(Math.max(0, Math.min(1, extra[v * 5 + 3 + c])) * 65535); }
  const lim = (f) => [0, 1, 2].map((c) => { let m = f === Math.min ? Infinity : -Infinity; for (let i = c; i < FP.length; i += 3) m = f(m, FP[i]); return m; });
  p.attributes = { POSITION: guarda(FP, un, 'VEC3', 5126, 34962, { min: lim(Math.min), max: lim(Math.max) }), NORMAL: guarda(FN, un, 'VEC3', 5120, 34962, { normalized: true }, 4), TEXCOORD_0: guarda(FU, un, 'VEC2', 5123, 34962, { normalized: true }, 4) };
  p.indices = un < 65535 ? guarda(Uint16Array.from(I), I.length, 'SCALAR', 5123, 34963) : guarda(I, I.length, 'SCALAR', 5125, 34963);
  console.log(`${malha.name || 'peça'}: ${tri0} -> ${I.length / 3} triângulos, ${nv} -> ${m0} (repetidos) -> ${un} pontos, desvio ${(erro * 100).toFixed(2)}% do tamanho`);
}
g.images = (g.images || []).map((im) => { const v = g.bufferViews[im.bufferView]; return { ...im, bufferView: view(bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength)) }; });
Object.assign(g, { accessors: acc, bufferViews: views, extensionsUsed: [...new Set([...(g.extensionsUsed || []), 'KHR_mesh_quantization'])], extensionsRequired: [...new Set([...(g.extensionsRequired || []), 'KHR_mesh_quantization'])] });
while (tam % 4) { partes.push(Buffer.alloc(1)); tam++; } g.buffers = [{ byteLength: tam }];
let js = Buffer.from(JSON.stringify(g)); if (js.length % 4) js = Buffer.concat([js, Buffer.alloc(4 - js.length % 4, 32)]);
const cab = Buffer.alloc(12); cab.write('glTF'); cab.writeUInt32LE(2, 4); cab.writeUInt32LE(28 + js.length + tam, 8);
const bloco = (t, l) => { const b = Buffer.alloc(8); b.writeUInt32LE(l, 0); b.write(t, 4, 'latin1'); return b; };
fs.writeFileSync(saida, Buffer.concat([cab, bloco('JSON', js.length), js, bloco('BIN\0', tam), ...partes])); console.log(`${(d.length / 1024).toFixed(0)} KB -> ${(fs.statSync(saida).size / 1024).toFixed(0)} KB`);
