#!/usr/bin/env python3
"""Acerta a pintura de cada mascarado da Vigília pelo lugar no corpo, sem gastar crédito.

O Meshy acertou a forma e errou a leitura: a cara veio de bicho vivo (olho, pelo, pescoço), os pavios do Acendedor vieram
vermelhos (cachecol), o cesto do Trançado veio de uma cor só e o Lança-breu ganhou meia-calça. A Vigília é gente de máscara.
Aqui cada ponto da pintura descobre em que parte do corpo está (altura, frente ou costas, e o osso que manda nele) e a
receita troca só o que está errado. A sombra das dobras sai da própria forma.

Uso:  python3 ferramentas/pintar_mascarado.py trancado|breu|acendedor com-esqueleto.glb pintado.glb [lado da imagem, pra testar rápido]
Depois: vestir_esqueleto.py. Os números das receitas estão na medida do arquivo do Meshy (corpo de 1,9 de altura, de frente pro +z).
"""
import io, json, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparar_objeto import dados, le
from pintar_objeto import degrau, lugares, luz, mistura, nuvem

PARTES = {'cabeca': ('Head',), 'pescoco': ('neck',), 'ante': ('LeftForeArm', 'RightForeArm'), 'mao': ('Hand',), 'canela': ('LeftLeg', 'RightLeg'), 'pe': ('Foot', 'Toe')}


def solda(P):                                 # a pintura parte a malha em ilhas: aqui os pontos repetidos voltam a ser um só
    _, prim, inv = np.unique(np.round(P * 4000).astype(int), axis=0, return_index=True, return_inverse=True); return prim, inv.ravel()


def cova(P, N, raio):                         # quanto cada ponto está no fundo de uma dobra: 0 na crista, 1 no vão
    prim, inv = solda(P); Q = P[prim]; n = np.zeros_like(Q); np.add.at(n, inv, N); n /= np.maximum(1e-9, np.linalg.norm(n, axis=1))[:, None]
    cel = np.floor(Q / raio).astype(int); ordem = np.lexsort(cel.T); chave = {}
    for i in ordem: chave.setdefault(tuple(cel[i]), []).append(i)
    r = np.zeros(len(Q))
    for c, quem in chave.items():
        viz = np.concatenate([chave[v] for v in ((c[0] + a, c[1] + b, c[2] + d) for a in (-1, 0, 1) for b in (-1, 0, 1) for d in (-1, 0, 1)) if v in chave])
        d = Q[viz][None] - Q[quem][:, None]; dist = np.linalg.norm(d, axis=-1); w = np.clip(1 - dist / raio, 0, 1); r[quem] = ((d * n[quem][:, None]).sum(-1) * w).sum(1) / np.maximum(1e-9, w.sum(1)) / raio
    return np.clip(.5 + r * 3.2, 0, 1)[inv]


def acima_da_ponta(P, I):                     # pra cada ponto do pavio, quanto falta pra ponta dele: desce pela malha até não ter mais pra onde
    prim, inv = solda(P); Q = P[prim]; T = inv[I.reshape(-1, 3)]; A = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); A = np.concatenate([A, A[:, ::-1]])
    desce = np.arange(len(Q)); y = Q[:, 1]; o = np.lexsort((-y[A[:, 1]], A[:, 0])); A = A[o]; desce[A[:, 0]] = np.where(y[A[:, 1]] < y[A[:, 0]], A[:, 1], A[:, 0])
    for _ in range(18): desce = desce[desce]
    return (y - y[desce])[inv], desce[inv]


def sangra(cor, tem):                         # o vazio em volta de cada ilha ganha a cor da beira dela: sem isso a costura aparece como risco claro
    pil = [(cor * tem[..., None], tem.astype(float))]
    while pil[-1][1].shape[0] > 1 and pil[-1][1].shape[0] % 2 == 0: c, w = pil[-1]; h = w.shape[0] // 2; w2 = w.reshape(h, 2, h, 2).sum((1, 3)); c2 = c.reshape(h, 2, h, 2, 3).sum((1, 3)); k = np.maximum(1, w2); pil.append((c2 / k[..., None], w2 / k))
    cheio = None
    for c, w in reversed(pil): v = c / np.maximum(1e-9, w)[..., None]; cheio = v if cheio is None else np.where((w > 0)[..., None], v, np.repeat(np.repeat(cheio, 2, 0), 2, 1))
    return cheio


def rachado(P, onde, quantos, semente):       # barro que secou: distância até a beira da placa, e a cor de cada placa
    s = np.random.default_rng(semente); q = P[onde]; c = q[s.choice(len(q), quantos, replace=False)]; f = np.zeros(len(q)); cor = s.uniform(.86, 1.12, quantos); k = np.zeros(len(q))
    for i in range(0, len(q), 20000):
        d = np.linalg.norm(q[i:i + 20000, None] - c[None], axis=-1); o = np.argpartition(d, 1, axis=1)[:, :2]; a, b = np.take_along_axis(d, o, 1).T; f[i:i + 20000] = b - a; k[i:i + 20000] = cor[o[:, 0]]
    return f, k


def tinge(cor, onde, alvo, detalhe=1., lim=(.45, 1.7)):   # troca a cor guardando o claro e escuro da pintura que já estava ali
    if not onde.any(): return
    L = luz(cor[onde]); k = np.clip(L / max(1, np.median(L)), *lim) ** detalhe; cor[onde] = np.clip(np.asarray(alvo, float) * k[:, None], 0, 255)


def mascara(c, X, y, z, frente, tinta, olhos, tam=(.026, .0125), capuz=(34, 30, 29)):
    """da linha da orelha pra frente é a máscara pintada; pra trás e no pescoço é o capuz de pano. Olho é furo."""
    cab = X['cabeca'] > .5; ore = cab & X['orelha']; pano = cab & ~ore & (z < frente(y)) | X['nuca']; tinge(c, pano, capuz, .5, (.6, 1.5))
    rosto = cab & ~pano; c[rosto] = tinta(c[rosto], X['P'][rosto], X['cova'][rosto])
    beira = rosto & ~ore & (z < frente(y) + .012); c[beira] = c[beira] * .35                                # a espessura da máscara, na sombra
    for ox, oy, inc in olhos:
        p = X['P']; dx = (abs(p[..., 0]) - ox); dy = p[..., 1] - oy - inc * dx; d = np.hypot(dx / tam[0], dy / tam[1]); perto = rosto & (z > frente(y) + .03)
        c[:] = mistura(c, c * .5, np.where(perto, (1 - degrau(1.1, 1.75, d)) * .8, 0)); c[:] = mistura(c, [6, 5, 5], np.where(perto, 1 - degrau(.94, 1.1, d), 0))
    return cab, pano


def madeira(base, claro, nariz, papo):        # tinta gasta em cima de madeira: veio fino, lasca na beira. nariz: a ponta do focinho
    def f(c, P, cv):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; L = luz(c); veio = .5 + .5 * np.sin(x * 420 + 6 * np.sin(y * 38) + 3 * np.sin(z * 60)); r = np.array(base, float) * np.clip(L / np.median(L), .55, 1.3)[:, None] ** .7 * (.86 + .14 * veio)[:, None]
        r = mistura(r, claro, papo(x, y, z) * (.75 + .25 * veio)); r = mistura(r, [16, 13, 12], 1 - degrau(.026, .034, np.linalg.norm((P - np.array(nariz) + [0, 0, .014]) * [1, 1.15, .8], axis=-1))); r = mistura(r, [118, 84, 54], degrau(.62, .8, nuvem(P, .05, 9)) * (1 - cv) * .55); return r * (1.12 - .6 * cv)[:, None]
    return f


def trancado(X, c):
    P = X['P']; x, y, z = P[..., 0], P[..., 1], P[..., 2]; ax = abs(x); cv = X['cova']; L = luz(c); sat = c.max(-1) - c.min(-1); n, m = nuvem(P, .3, 3), nuvem(P, .08, 7)
    X['orelha'] = (y > 1.745) & (z < .1); X['nuca'] = (y > 1.42) & (y < 1.62) & (np.hypot(ax / .082, (z + .03) / .08) < 1)
    branco = (L > 118) & (sat < 60) & (y < 1.55) & (y > .89) & (X['cabeca'] < .5); verm = (c[..., 0] > c[..., 1] * 2.1) & (y < 1.0) & (y > .42) | (y > .455) & (y < .862) & (ax < .33)
    corda = ~branco & ~verm & (X['cabeca'] < .5) & ~X['nuca'] & (((y > .86) & (y < 1.29) & (ax < .3)) | ((y >= 1.25) & (y < 1.62) & (ax < .222)))
    cesto = corda & (y < 1.335) & ~((y > 1.27) & (z < 0)); alca = corda & ~cesto
    ante = (ax > .455) & (ax < .715) & (y > 1.2); canela = (y > .13) & (y < .445) & ~verm; pele = ~(branco | verm | corda | ante | canela) & (X['cabeca'] < .5) & ~X['nuca']
    # fibra: cor de mel, com duas voltas de fibra escura, da defumada
    volta = np.zeros(L.shape)
    for h in (1.02, 1.215): volta = np.maximum(volta, 1 - degrau(.024, .032, abs(y - h)))
    tinge(c, cesto, [172, 116, 58], .7, (.5, 1.35)); c[:] = mistura(c, c * [.36, .30, .30], volta * cesto); tinge(c, alca, [176, 132, 78], .7, (.5, 1.35))
    for onde, v in ((ante, ax), (canela, y)): tinge(c, onde, [146, 98, 52], .6, (.5, 1.4)); c[:] = mistura(c, c * [.42, .38, .36], onde * (1 - degrau(.12, .3, abs((v * 34) % 1 - .5) * 2)))   # palha enrolada, volta por volta
    tinge(c, branco, [150, 122, 86], .8, (.5, 1.2)); tinge(c, pele, [116, 74, 48], .9); tinge(c, verm, [112, 42, 28], .7, (.5, 1.25))
    fibra = corda | ante | canela; c[:] = np.where(fibra[..., None], c * (1.25 - 1.05 * cv)[..., None] * (.82 + .3 * m)[..., None], c * (1.15 - .5 * cv)[..., None])
    cab, _ = mascara(c, X, y, z, lambda y: .0 + (1.6 - y) * .12, madeira([158, 62, 34], [184, 158, 122], (0, 1.492, .199), lambda x, y, z: degrau(1.565, 1.545, y + abs(x) * .4) * degrau(.05, .07, z)), [(.056, 1.634, .32)])
    c[cab & (y < 1.568) & (z < .1)] = [30, 26, 25]                                                          # o pano por dentro da boca da máscara
    poeira = degrau(.62, .3, y) * (.25 + .5 * n) * ~cab; return mistura(c, [138, 74, 46], poeira * .55)


def breu(X, c):
    P = X['P']; x, y, z = P[..., 0], P[..., 1], P[..., 2]; ax = abs(x); cv = X['cova']; L = luz(c); n, m = nuvem(P, .3, 5), nuvem(P, .07, 6)
    X['orelha'] = (y > 1.715) & (ax > .035); X['nuca'] = (y > 1.484) & (y < 1.6) & (np.hypot(ax, z - .012) < .1) & (z < .092)
    laranja = (c[..., 0] > c[..., 1] * 1.32) & (y > .63) & (y < 1.53) & (X['cabeca'] < .5) & ~X['nuca']; barro = laranja & ((z > .115) | (y < 1.1)) & ~((ax > .145) & (y > 1.1)); pote = (y > 1.5) & (z < -.095); cesto = (z < -.055) & (y > 1.08) & (y <= 1.53) & (ax < .27) & ~laranja
    perna = (y < .378) & (y > .1); pe = y <= .1; perna |= (y < .4) & (y > .1) & (np.hypot(ax - .16, z - .03) < .055)
    torto = P + .014 * np.stack([nuvem(P, .05, 31) - .5, nuvem(P, .05, 32) - .5, 0 * x], -1) * 2; tinge(c, barro, [150, 98, 58], .5)
    for quantos, sem, fino, fundo in ((150, 4, .0052, .38), (700, 14, .0024, .8)): f, k = rachado(torto, barro, quantos, sem); c[barro] *= ((.5 + .5 * k) * (fundo + (1 - fundo) * degrau(.0, fino, f)))[:, None]
    c[barro] *= (.84 + .32 * n[barro])[:, None]; c[:] = mistura(c, c * [.62, .5, .42], barro * degrau(.95, .66, y + (m - .5) * .12) * .75)     # a barra, úmida de óleo, é mais escura
    tinge(c, pote, [146, 80, 50], .8); tinge(c, cesto, [124, 92, 54], 1.1); tinge(c, perna | pe, [112, 72, 48], .6)
    # breu: escorre do peito e da boca dos potes, e espirra
    pr = np.zeros(L.shape)
    for px, ya, yb, w in ((-.088, 1.34, 1.02, .015), (-.046, 1.36, 1.17, .011), (.022, 1.33, .84, .021), (.074, 1.36, 1.10, .010), (.108, 1.06, .80, .012)):
        d = abs(x - px - .006 * np.sin(y * 31 + px * 90)); larg = w * (.75 + .55 * degrau(yb + .09, yb + .02, y)); pr = np.maximum(pr, (1 - degrau(larg * .8, larg * 1.1, np.where(y < yb + .016, np.hypot(d, (yb + .016 - y) * .8), d))) * (y < ya) * (y > yb - .01))
    pr = np.maximum(pr, 1 - degrau(.72, .86, np.hypot((x + .01) / .125, (y - 1.345) / .036) + (m - .5) * .9)); pr *= barro & (z > .09); pr = np.maximum(pr, barro * degrau(.76, .80, m) * degrau(.5, .75, n)); boca = pote * degrau(1.572, 1.584, y + .02 * np.sin(np.arctan2(z + .165, ax - .145) * 5 + 2 * np.sign(x))); pr = np.maximum(pr, boca)
    c[:] = c * (1.2 - .7 * cv)[..., None]
    cab, _ = mascara(c, X, y, z, lambda y: .028 + (1.62 - y) * .1, madeira([170, 80, 38], [178, 146, 108], (0, 1.531, .275), lambda x, y, z: degrau(1.575, 1.55, y + abs(x) * .35) * degrau(.07, .1, z)), [(.059, 1.632, .3)], (.031, .0175))
    fuligem = np.where(cab, degrau(1.66, 1.9, y + (n - .5) * .14) * .62 + .16 * m * n, degrau(1.0, 1.5, y) * .3 * n * ~barro); c[:] = mistura(c, [22, 19, 18], np.clip(fuligem, 0, .85))
    c[:] = mistura(c, [15, 12, 11], pr * .97); c[:] = mistura(c, [96, 88, 84], pr * degrau(.56, .68, nuvem(P, .03, 21)) * .28)                                          # breu brilha: um risco claro
    return mistura(c, [138, 74, 46], degrau(.26, .0, y) * (.3 + .5 * m) * .7)


def acendedor(X, c):
    P = X['P']; x, y, z = P[..., 0], P[..., 1], P[..., 2]; ax = abs(x); cv = X['cova']; L = luz(c); n, m = nuvem(P, .3, 8), nuvem(P, .06, 2); ang = np.arctan2(x, z + .05)
    X['orelha'] = np.zeros(L.shape, bool); verm = (c[..., 0] > c[..., 1] * 1.75) & (c[..., 0] > c[..., 2] * 1.6) & (c[..., 0] > 38) & ((X['cabeca'] < .6) | (z < .03) & (y < 1.68))
    px, py = X['px'], X['py']; faixa = verm & (z > .06) & (y < 1.33) & (((px > -.06) & (px < .02) & (py < .72)) | ((px > .03) & (px < .11) & (py > .89) & (py < .975)))
    pavio = verm & ~faixa; h = X['alto']; cab = X['cabeca'] > .6; azul = ((c[..., 2] > c[..., 0] * 1.05) | (y > .19) & (y < .86) & (ax < .34) | (ax > .27) & (ax < .60) & (y > 1.2)) & ~cab & ~verm; cabaca = (y > .86) & (y < 1.03) & (z > .1) & (x > -.02) & ~verm & ~azul; pele = ~(verm | azul | cab | cabaca)
    # pavio: algodão cru em cima, encharcado de óleo no meio, queimado na ponta
    fio = .5 + .5 * np.sin(y * 330 + ang * 26); tinge(c, pavio, [158, 124, 80], .9, (.4, 1.35)); c[:] = np.where(pavio[..., None], c * (.84 + .2 * fio)[..., None], c)
    oleo = degrau(1.42, .95, y + (n - .5) * .2); c[:] = mistura(c, c * [.68, .54, .38], pavio * oleo); queima = (1 - degrau(.035, .20, h + (m - .5) * .07)) * (py < 1.3); c[:] = mistura(c, [20, 16, 15], pavio * np.clip(queima, 0, 1) * .97)
    brasa = pavio * (1 - degrau(.006, .03, h)) * (X['sorte'] > .45) * (py < 1.3); c[:] = mistura(c, [255, 104, 26], brasa * (.55 + .45 * m))
    punho = azul & ((y < .262) | (ax > .60)); tinge(c, azul & ~punho, [34, 44, 74], .8, (.5, 1.5)); tinge(c, punho, [38, 46, 72], .7, (.5, 1.3)); barra = np.where(y < .8, y - .245, ax - .43); cobre = azul & (abs(barra - .03) < .036) & (abs((barra * 62) % 1 - .5) < .26); c[:] = mistura(c, [158, 96, 48], cobre * .85)     # barra de fio de cobre tecido no anil, na perna e na manga
    tinge(c, faixa, [128, 44, 28], .8); tinge(c, cabaca, [104, 66, 34], .9); tinge(c, pele, [98, 64, 44], .8)
    c[:] = c * (1.22 - .8 * cv)[..., None]; metal = cab & (c[..., 0] > c[..., 2] * 1.25); c[:] = mistura(c, c * [1.16, .98, .82], metal * .7); c[:] = mistura(c, [58, 112, 92], metal * degrau(.55, .8, cv) * .5)    # zinabre nos vãos do cobre
    escuro = cab & ~metal; tinge(c, escuro, [44, 34, 30], .8, (.5, 2.2)); return mistura(c, [138, 74, 46], degrau(.22, .0, y) * (.25 + .5 * m) * .6)


RECEITA = {'trancado': trancado, 'breu': breu, 'acendedor': acendedor}


def main():
    if len(sys.argv) < 4 or sys.argv[1] not in RECEITA: sys.exit(__doc__)
    g, b = le(sys.argv[2]); b = bytearray(b); p = g['meshes'][0]['primitives'][0]; at = p['attributes']; ler = lambda i: dados(g, bytes(b), i).astype(float)
    P, U, N, I, J, W = ler(at['POSITION']), ler(at['TEXCOORD_0']), ler(at['NORMAL']), dados(g, bytes(b), p['indices']).astype(int).ravel(), dados(g, bytes(b), at['JOINTS_0']).astype(int), ler(at['WEIGHTS_0'])
    nomes = np.array([g['nodes'][j]['name'] for j in g['skins'][0]['joints']]); parte = {k: (W * np.isin(J, [i for i, q in enumerate(nomes) if (q in v if k != 'mao' and k != 'pe' else any(t in q for t in v))])).sum(1) for k, v in PARTES.items()}
    im = g['textures'][g['materials'][p.get('material', 0)]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; v = g['bufferViews'][g['images'][im]['bufferView']]
    C = Image.open(io.BytesIO(bytes(b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))).convert('RGB'); C = C.resize((int(sys.argv[4]),) * 2, Image.LANCZOS) if len(sys.argv) > 4 else C; L = C.size[0]; antes = np.asarray(C).astype(float)
    alto, ponta = acima_da_ponta(P, I); sorte = np.random.default_rng(12).uniform(size=len(P))[ponta]; Q = P[solda(P)[0]][ponta]; fina, larga = cova(P, N, .03), cova(P, N, .075); cv = np.clip(.65 * fina + .35 * larga, 0, 1)
    M, tem = lugares(P, U, I, L); nome = ['cova', 'alto', 'sorte', 'px', 'py', 'pz'] + list(PARTES); q = [cv, alto, sorte, *Q.T] + [parte[k] for k in PARTES]; X = {'P': M.astype(float)}
    q += [cv] * (-len(q) % 3)
    for i in range(0, len(q), 3): a, _ = lugares(np.stack(q[i:i + 3], 1), U, I, L); X.update({k: a[..., j] for j, k in enumerate(nome[i:i + 3])})
    cor = sangra(RECEITA[sys.argv[1]](X, antes.copy()), tem); fim = io.BytesIO(); Image.fromarray(np.clip(cor, 0, 255).astype('u1')).save(fim, 'JPEG', quality=95); d = fim.getvalue()
    while len(b) % 4: b.append(0)
    g['bufferViews'].append({'buffer': 0, 'byteOffset': len(b), 'byteLength': len(d)}); b.extend(d); g['images'][im] = {'bufferView': len(g['bufferViews']) - 1, 'mimeType': 'image/jpeg'}
    while len(b) % 4: b.append(0)
    g['buffers'] = [{'byteLength': len(b)}]; js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
    open(sys.argv[3], 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(b)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(b), b'BIN\x00') + bytes(b)); print(sys.argv[3], 'pronto', L, 'px')


if __name__ == '__main__': main()
