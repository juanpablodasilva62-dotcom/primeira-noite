#!/usr/bin/env python3
"""Acerta a pintura de um objeto do Meshy pelo lugar de cada ponto no espaço, sem gastar crédito.

O Meshy acerta a forma e erra um material ou outro (o copo de cobre do rádio veio de barro, o fogareiro da avó veio novo em folha).
Aqui cada ponto da imagem descobre onde ele fica no objeto (altura, distância do meio), e a receita muda a cor, o metal e a
aspereza só ali. A receita também pode mexer na forma (o copo do rádio era alto demais).

Uso:  python3 ferramentas/pintar_objeto.py radio|fogareiro cor.glb pintado.glb
Depois: simplificar.mjs e preparar_objeto.py, como os outros. Os números das receitas estão na medida do arquivo do Meshy.
"""
import io, json, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparar_objeto import dados, le

degrau = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
luz = lambda c: c @ np.array([.2126, .7152, .0722])


def nuvem(P, tam, semente):                   # mancha macia no espaço (não na imagem, senão aparece a emenda): de 0 a 1
    s = np.random.default_rng(semente); r = np.zeros(P.shape[:-1]); peso = 0
    for o in range(3):
        for _ in range(7):
            d = s.normal(size=3); d *= 6.283 / tam * 1.9 ** o / np.linalg.norm(d); a = .55 ** o; r += a * np.sin(P @ d + s.uniform(0, 6.283) + 1.3 * np.sin(P @ d[[1, 2, 0]] * .6)); peso += a
    return np.clip(.5 + r / peso * 1.5, 0, 1)


def lugares(P, U, I, L):                      # pra cada ponto da imagem, onde ele fica no objeto
    M = np.zeros((L, L, 3), 'f4'); tem = np.zeros((L, L), bool); q = np.c_[U[:, 0] * L - .5, U[:, 1] * L - .5]
    for t in I.reshape(-1, 3):
        a, b, c = q[t]; det = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(det) < 1e-9: continue
        x0, y0 = np.maximum(np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1, L - 1)
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); u = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / det; v = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / det; w = 1 - u - v
        d = (u >= -.02) & (v >= -.02) & (w >= -.02); M[Y[d], X[d]] = u[d][:, None] * P[t[0]] + v[d][:, None] * P[t[1]] + w[d][:, None] * P[t[2]]; tem[Y[d], X[d]] = True
    for _ in range(6):                        # enche a borda das ilhas, pra emenda não puxar a cor velha
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            viz, tv = np.roll(M, (dy, dx), (0, 1)), np.roll(tem, (dy, dx), (0, 1)); novo = tv & ~tem; M[novo] = viz[novo]; tem = tem | novo
    return M, tem


def mistura(c, alvo, k): return c + (np.asarray(alvo, float) - c) * np.asarray(k)[..., None]


def radio(P, cor, metal, asp):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; d = np.linalg.norm(P - np.array([0, -.125, -.062]), axis=-1) - .763; eixo = np.hypot(x, z - .04); L = luz(cor)
    copo = (y > .70) & (eixo < .4); arame = (y > .575) & (y <= .70) & (eixo < .3); grampo = (abs(x) > .42) & (d > .017) & (y > -.42) & (y < .52) & (z < .36) & (z > -.3)
    emenda = (abs(x) > .2) & (abs(d) < .03) & (y > -.72) & (y < .575) & (z < .2) & (z > -.35) & (L > 118) & ~grampo; cor = mistura(cor, [44, 27, 18], emenda * .9)    # a emenda é colada com breu
    cobre = np.array([190, 116, 62.]); velho = nuvem(P, .22, 3)
    for onde, tom, a in ((copo, .8, 92), (arame, .72, 105), (grampo, 1.05, 74)):
        k = L[onde] / max(1, np.median(L[onde])); cor[onde] = np.clip(cobre * tom * np.clip(k, .55, 1.35)[:, None], 0, 255) * (.72 + .28 * velho[onde])[:, None]; metal[onde] = 235; asp[onde] = a + 60 * (1 - velho[onde])
    barro = ~(copo | arame | grampo) & (z < .62) & (y > -.6) & (L < 110); cor = mistura(cor, [92, 58, 42], barro * (.25 + .3 * nuvem(P, .7, 8))); asp = np.where(barro, np.maximum(asp, 150), asp)   # menos brilho de louça nova
    trama = (d > -.2) & (z > .62) & (np.hypot(x, y + .12) < .57) & (L > 95); cor = mistura(cor, cor * [.86, .8, .7], trama * .9)                                                              # pano velho, um pouco amarelado
    return cor, metal, asp


def forma_radio(P):                           # o copo baixa: sobra altura na prateleira pro cristal
    P = P.copy(); alto = P[:, 1] > .70; P[alto, 1] = .70 + (P[alto, 1] - .70) * .4; return P


def fogareiro(P, cor, metal, asp):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; r = np.hypot(x, z); L = luz(cor); cinza = cor.max(-1) - cor.min(-1) < 40
    dentro = (r < .75) & (y > -.42) & cinza; bico = z > .74; pe = y < -.36
    cor = mistura(cor, L[..., None] * np.array([1.12, .97, .86]), .34); cor = cor * np.array([.74, .72, .74])                                                    # barro velho: menos laranja
    n, m = nuvem(P, .55, 5), nuvem(P, .2, 11); fumaca = np.clip(degrau(.02, .46, y + (n - .5) * .5) * .8 + degrau(.40, .5, y) * .35, 0, .93) * (.7 + .3 * m); fumaca = np.where(bico, fumaca * .25, fumaca)
    cor = mistura(cor, [30, 25, 23], fumaca); cor = np.where(dentro[..., None], mistura(np.repeat(L[..., None], 3, -1) * [.62, .56, .52], [128, 120, 112], .35 * m * (y < -.1)), cor)          # fuligem dentro, cinza no fundo
    cor = np.where((bico & ~dentro)[..., None], mistura(cor, [168, 112, 80], .3), cor); cor = mistura(cor, [150, 122, 98], np.where(pe, .28 * m, 0))
    metal[...] = 0; asp[...] = np.clip(205 + 40 * n, 0, 255); return cor, metal, asp


RECEITA = {'radio': (radio, forma_radio), 'fogareiro': (fogareiro, None)}


def main():
    if len(sys.argv) < 4 or sys.argv[1] not in RECEITA: sys.exit(__doc__)
    pinta, forma = RECEITA[sys.argv[1]]; g, b = le(sys.argv[2]); b = bytearray(b); p = g['meshes'][0]['primitives'][0]; at = p['attributes']
    P, U, I = dados(g, bytes(b), at['POSITION']).astype(float), dados(g, bytes(b), at['TEXCOORD_0']).astype(float), dados(g, bytes(b), p['indices']).astype(int).ravel()
    pb = g['materials'][p.get('material', 0)]['pbrMetallicRoughness']; fonte = lambda t: g['textures'][t['index']]['source']; ic, im = fonte(pb['baseColorTexture']), fonte(pb['metallicRoughnessTexture'])
    def imagem(i): v = g['bufferViews'][g['images'][i]['bufferView']]; return Image.open(io.BytesIO(bytes(b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))).convert('RGB')
    C = imagem(ic); L = C.size[0]; mr = np.asarray(imagem(im).resize((L, L))).astype(float); M, tem = lugares(P, U, I, L); antes = np.asarray(C).astype(float)
    cor, metal, asp = pinta(M.astype(float), antes.copy(), mr[..., 2].copy(), mr[..., 1].copy()); cor = np.where(tem[..., None], cor, antes)
    sai = np.stack([mr[..., 0], np.where(tem, asp, mr[..., 1]), np.where(tem, metal, mr[..., 2])], -1)
    if forma:
        a = g['accessors'][at['POSITION']]; v = g['bufferViews'][a['bufferView']]; novo = forma(P).astype('<f4'); passo = v.get('byteStride') or 12; ini = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        for k in range(len(novo)): b[ini + k * passo:ini + k * passo + 12] = novo[k].tobytes()
        a['min'], a['max'] = novo.min(0).tolist(), novo.max(0).tolist()
    for i, q in ((ic, cor), (im, sai)):       # a imagem nova entra no fim do arquivo; a velha sai quando o preparar_objeto.py regrava
        fim = io.BytesIO(); Image.fromarray(np.clip(q, 0, 255).astype('u1')).save(fim, 'JPEG', quality=95); d = fim.getvalue()
        while len(b) % 4: b.append(0)
        g['bufferViews'].append({'buffer': 0, 'byteOffset': len(b), 'byteLength': len(d)}); b.extend(d); g['images'][i] = {'bufferView': len(g['bufferViews']) - 1, 'mimeType': 'image/jpeg'}
    while len(b) % 4: b.append(0)
    g['buffers'] = [{'byteLength': len(b)}]; js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
    open(sys.argv[3], 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(b)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(b), b'BIN\x00') + bytes(b)); print(sys.argv[3], 'pronto', L, 'px, coberto', round(100 * tem.mean()), '%')


if __name__ == '__main__': main()
