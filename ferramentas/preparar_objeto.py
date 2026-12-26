#!/usr/bin/env python3
"""Prepara um objeto do Meshy (arma, lampião, pote) pro jogo: põe no eixo certo, no tamanho certo, e deixa leve.

O Meshy entrega o objeto deitado em qualquer direção, com três imagens de 2 mil pontos (cor, metal/aspereza e relevo): uns 11 MB.
Aqui ele sai de pé no eixo que o jogo usa, em metros, com as imagens reduzidas e a malha guardada em números curtos.

Uso:
  python3 ferramentas/preparar_objeto.py entrada.glb saida.glb
      --origem x,y,z     ponto do modelo que vira o (0,0,0) do jogo (ex.: o meio do cabo)
      --cima x,y,z       direção do modelo que vira +Y (ex.: do cabo pra ponta)
      --lado x,y,z       direção do modelo que vira +X (ex.: o lado do fio)
      --escala sx,sy,sz  metros por unidade do modelo, em cada eixo novo (um número só vale pros três)
      --cor 1024 --relevo 1024 --metal 512   lado de cada imagem (0 tira a imagem)
      --soltos 300,600   os pedaços da malha que não encostam no resto e têm entre 300 e 600 triângulos viram peças
                         próprias (solto1, solto2, do maior pro menor), pra o jogo poder esconder uma: a folha que se colhe

Precisa de numpy e do Pillow.
"""
import io, json, struct, sys
import numpy as np
from PIL import Image

TIPO = {5120: 'i1', 5121: 'u1', 5122: 'i2', 5123: 'u2', 5125: 'u4', 5126: 'f4'}
QTD = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def le(caminho):
    d = open(caminho, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]
    return json.loads(d[20:20 + n]), d[20 + n + 8:]


def dados(g, b, i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; q = QTD[a['type']]; t = np.dtype('<' + TIPO[a['componentType']])
    ini = v.get('byteOffset', 0) + a.get('byteOffset', 0); passo = v.get('byteStride') or t.itemsize * q
    cru = np.frombuffer(b, dtype=np.uint8, count=(a['count'] - 1) * passo + t.itemsize * q, offset=ini)
    if passo != t.itemsize * q: cru = np.concatenate([cru[k * passo:k * passo + t.itemsize * q] for k in range(a['count'])])
    return np.frombuffer(cru.tobytes(), dtype=t).reshape(-1, q)


def opcao(nome, padrao):
    return sys.argv[sys.argv.index(nome) + 1] if nome in sys.argv else padrao


def tres(txt):
    v = [float(x) for x in txt.split(',')]
    return np.array(v * 3 if len(v) == 1 else v)


def main():
    arg = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and not sys.argv[i - 1].startswith('--')]
    if len(arg) < 2: sys.exit(__doc__)
    g, b = le(arg[0])
    origem, cima, lado, esc = tres(opcao('--origem', '0,0,0')), tres(opcao('--cima', '0,1,0')), tres(opcao('--lado', '1,0,0')), tres(opcao('--escala', '1'))
    cima /= np.linalg.norm(cima); lado -= cima * (lado @ cima); lado /= np.linalg.norm(lado); fundo = np.cross(lado, cima)
    R = np.stack([lado, cima, fundo])          # linhas: os eixos novos escritos no modelo
    bin_, views, acc = bytearray(), [], []

    def view(d, alvo=None):
        while len(bin_) % 4: bin_.append(0)
        v = {'buffer': 0, 'byteOffset': len(bin_), 'byteLength': len(d)}
        if alvo: v['target'] = alvo
        bin_.extend(d); views.append(v); return len(views) - 1

    def guarda(m, tipo, comp, alvo=None, norm=False, lim=False):
        a = {'bufferView': view(m.tobytes(), alvo), 'componentType': comp, 'count': len(m), 'type': tipo}
        if norm: a['normalized'] = True
        if lim: a['min'] = m.min(0).tolist(); a['max'] = m.max(0).tolist()
        acc.append(a); return len(acc) - 1

    def peca(P, N, U, I):                       # grava uma peça e devolve a primitiva dela
        novo = {'POSITION': guarda(P.astype('<f4'), 'VEC3', 5126, 34962, lim=True)}
        if N is not None:
            N4 = np.zeros((len(N), 4), dtype='i1'); N4[:, :3] = np.round(N * 127); novo['NORMAL'] = guarda(N4, 'VEC3', 5120, None, norm=True)
            views[acc[novo['NORMAL']]['bufferView']]['byteStride'] = 4; views[acc[novo['NORMAL']]['bufferView']]['target'] = 34962
        if U is not None:
            novo['TEXCOORD_0'] = guarda(np.round(np.clip(U, 0, 1) * 65535).astype('<u2'), 'VEC2', 5123, 34962, norm=True) if U.min() >= -1e-6 and U.max() <= 1 + 1e-6 else guarda(U.astype('<f4'), 'VEC2', 5126, 34962)
        return {'attributes': novo, 'indices': guarda(I.astype('<u2') if I.max() < 65536 else I.astype('<u4'), 'SCALAR', 5123 if I.max() < 65536 else 5125, 34963)}

    def corta(P, N, U, I, quais):               # só os triângulos escolhidos, com os vértices renumerados
        T = I.reshape(-1, 3)[quais]; usados, inv = np.unique(T, return_inverse=True)
        return P[usados], None if N is None else N[usados], None if U is None else U[usados], inv.reshape(-1)

    tri = 0; soltos = [int(x) for x in opcao('--soltos', '0,0').split(',')]; pecas = []
    for m in g['meshes']:
        for p in m['primitives']:
            at = p['attributes']; P = (dados(g, b, at['POSITION']).astype(np.float64) - origem) @ R.T * esc; N = U = None
            if 'NORMAL' in at: N = dados(g, b, at['NORMAL']).astype(np.float64) @ R.T / esc; N /= np.maximum(1e-9, np.linalg.norm(N, axis=1))[:, None]
            if 'TEXCOORD_0' in at: U = dados(g, b, at['TEXCOORD_0']).astype(np.float64)
            I = dados(g, b, p['indices']).astype(np.int64).ravel() if 'indices' in p else np.arange(len(P)); tri += len(I) // 3; resto = np.ones(len(I) // 3, dtype=bool); mat = p.get('material')
            if soltos[1] > 0:                   # junta os vértices que ocupam o mesmo ponto e agrupa os triângulos que se tocam
                _, sol = np.unique(np.round(P * 20000).astype(np.int64), axis=0, return_inverse=True); T = sol.ravel()[I].reshape(-1, 3); pai = np.arange(T.max() + 1)

                def raiz(x):
                    while pai[x] != x: pai[x] = pai[pai[x]]; x = pai[x]
                    return x
                for a_, b_, c_ in T:
                    ra, rb = raiz(a_), raiz(b_)
                    if ra != rb: pai[rb] = ra
                    ra, rc = raiz(a_), raiz(c_)
                    if ra != rc: pai[rc] = ra
                grupo = np.array([raiz(x) for x in T[:, 0]]); ids, cont = np.unique(grupo, return_counts=True)
                for k in np.argsort(-cont):
                    if soltos[0] <= cont[k] <= soltos[1]: q = grupo == ids[k]; resto &= ~q; pecas.append((f'solto{len(pecas) + 1}', mat, corta(P, N, U, I, q)))
            if m.get('name', '').startswith('nivel'): pecas.append((m['name'], mat, corta(P, N, U, I, resto)))   # os níveis do simplificar.mjs
            else: pecas.insert(0, ('corpo', mat, corta(P, N, U, I, resto)))
    g['meshes'], g['nodes'] = [], []
    for nome, mat, (P, N, U, I) in pecas:
        pr = peca(P, N, U, I)
        if mat is not None: pr['material'] = mat
        g['meshes'].append({'primitives': [pr]}); g['nodes'].append({'name': nome, 'mesh': len(g['meshes']) - 1}); print(' ', nome, len(I) // 3, 'triângulos')
    g['scenes'] = [{'nodes': list(range(len(g['nodes'])))}]; g['scene'] = 0
    # as imagens: cada uma no tamanho pedido, em JPEG
    papel = {}
    for mt in g.get('materials', []):
        pb = mt.get('pbrMetallicRoughness', {})
        for chave, onde, nome in (('baseColorTexture', pb, '--cor'), ('metallicRoughnessTexture', pb, '--metal'), ('normalTexture', mt, '--relevo'), ('occlusionTexture', mt, '--metal'), ('emissiveTexture', mt, '--cor')):
            if chave in onde:
                lado_px = int(opcao(nome, {'--cor': 1024, '--metal': 512, '--relevo': 1024}[nome]))
                if lado_px <= 0:
                    onde.pop(chave)
                    if chave == 'metallicRoughnessTexture': pb['metallicFactor'], pb['roughnessFactor'] = 0, .85   # sem a imagem, o material não pode ficar metal puro
                    continue
                papel[g['textures'][onde[chave]['index']]['source']] = (lado_px, 90 if nome == '--relevo' else 86)
    usadas = sorted(papel); troca = {v: k for k, v in enumerate(usadas)}; imgs = []
    for i in usadas:
        im = g['images'][i]; v = g['bufferViews'][im['bufferView']]; foto = Image.open(io.BytesIO(b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])).convert('RGB')
        lado_px, q = papel[i]
        if max(foto.size) > lado_px: foto = foto.resize((lado_px, lado_px), Image.LANCZOS)
        fim = io.BytesIO(); foto.save(fim, 'JPEG', quality=q, optimize=True); imgs.append({'bufferView': view(fim.getvalue()), 'mimeType': 'image/jpeg'})
    tex = []
    for mt in g.get('materials', []):
        pb = mt.get('pbrMetallicRoughness', {})
        for chave, onde in (('baseColorTexture', pb), ('metallicRoughnessTexture', pb), ('normalTexture', mt), ('occlusionTexture', mt), ('emissiveTexture', mt)):
            if chave in onde: tex.append({'source': troca[g['textures'][onde[chave]['index']]['source']]}); onde[chave] = {'index': len(tex) - 1}
    g['images'], g['textures'] = imgs, tex; g.pop('samplers', None)
    if not imgs: g.pop('images'); g.pop('textures')
    g['accessors'], g['bufferViews'] = acc, views; g['extensionsUsed'] = sorted(set(g.get('extensionsUsed', [])) | {'KHR_mesh_quantization'}); g['extensionsRequired'] = ['KHR_mesh_quantization']
    while len(bin_) % 4: bin_.append(0)
    g['buffers'] = [{'byteLength': len(bin_)}]
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
    open(arg[1], 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(bin_)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(bin_), b'BIN\x00') + bytes(bin_))
    print(arg[1], round((28 + len(js) + len(bin_)) / 1024), 'KB,', tri, 'triângulos,', len(imgs), 'imagens')


if __name__ == '__main__':
    main()
