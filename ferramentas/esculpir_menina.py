#!/usr/bin/env python3
"""Transforma a forma que o Meshy deu pra Menina-quati num quati de verdade, antes de pintar.

Por texto o gerador acerta o corpo (vestido, pata, unha), mas a cabeça sai com focinho curto e orelha de urso, e o rabo sai curto,
pendurado. Aqui, sem gastar crédito: a cabeça é dividida e alisada, o focinho estica, afina e arrebita na ponta, a orelha diminui, os
dois olhos viram duas bolas iguais, a cabeça cresce um pouco (é criança) e o rabo fica comprido, fino e em pé.

Uso:  python3 ferramentas/esculpir_menina.py forma-do-meshy.glb esculpida.glb
Guarda junto esculpida.npz, com o que o resto do caminho precisa saber de cada ponto: onde é rabo (e a que altura dele) e onde é queixo.
Precisa do numpy.
"""
import json, struct, sys
import numpy as np
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparar_objeto import dados, le

S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
un = lambda v: v / np.maximum(1e-12, np.linalg.norm(v, axis=-1, keepdims=True))


def solda(P): _, i, inv = np.unique((P * 1e5).round().astype(int), axis=0, return_index=True, return_inverse=True); return P[i].copy(), inv.ravel()


def divide(P, T, U, onde):
    """Uma divisão de Loop só na região pedida: cada triângulo vira quatro e a superfície fica mais redonda. U é a pintura de cada canto."""
    n = len(P); E = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); C = np.concatenate([T[:, 2], T[:, 0], T[:, 1]])  # canto oposto a cada aresta
    A, inv, qt = np.unique(E, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); corta = onde[A].min(1) > 0
    op = np.zeros((len(A), 3)); np.add.at(op, inv, P[C]); meio = P[A].mean(1); m2 = np.where((qt == 2)[:, None], P[A].sum(1) * .375 + op * .125, meio); novo = np.full(len(A), -1); novo[corta] = n + np.arange(corta.sum())
    w = (onde[A].min(1))[:, None]; Q = meio + (m2 - meio) * w
    # os pontos velhos também assentam
    viz, k = np.zeros((n, 3)), np.zeros(n); np.add.at(viz, A[:, 0], P[A[:, 1]]); np.add.at(viz, A[:, 1], P[A[:, 0]]); np.add.at(k, A[:, 0], 1); np.add.at(k, A[:, 1], 1)
    beta = np.where(k == 3, 3 / 16, 3 / (8 * np.maximum(k, 1)))[:, None]; V = P * (1 - beta * k[:, None]) + viz * beta; V = P + (V - P) * onde[:, None]
    ar = inv.reshape(3, -1).T; T2, U2 = [], []; M = novo[ar]; q = (M >= 0).sum(1)
    um = [(U[:, 0] + U[:, 1]) / 2, (U[:, 1] + U[:, 2]) / 2, (U[:, 2] + U[:, 0]) / 2]
    def bota(sel, cantos):                     # cantos: três pares (tipo, índice), v = ponto velho, m = meio da aresta
        T2.append(np.stack([T[sel, i] if t == 'v' else M[sel, i] for t, i in cantos], 1)); U2.append(np.stack([U[sel, i] if t == 'v' else um[i][sel] for t, i in cantos], 1))
    bota(q == 0, [('v', 0), ('v', 1), ('v', 2)])
    for c in ([('v', 0), ('m', 0), ('m', 2)], [('m', 0), ('v', 1), ('m', 1)], [('m', 2), ('m', 1), ('v', 2)], [('m', 0), ('m', 1), ('m', 2)]): bota(q == 3, c)
    for i in range(3):                         # na beirada da região o triângulo parte em dois ou três, sem deixar fresta
        a, b, c = i, (i + 1) % 3, (i + 2) % 3
        s1 = (q == 1) & (M[:, a] >= 0); bota(s1, [('v', a), ('m', a), ('v', c)]); bota(s1, [('m', a), ('v', b), ('v', c)])
        s2 = (q == 2) & (M[:, a] < 0); bota(s2, [('v', a), ('v', b), ('m', b)]); bota(s2, [('v', a), ('m', b), ('m', c)]); bota(s2, [('m', b), ('v', c), ('m', c)])
    return np.concatenate([V, Q[corta]]), np.concatenate(T2), np.concatenate(U2), A[corta]


def normais(P, T): f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N = np.zeros_like(P); [np.add.at(N, T[:, i], f) for i in range(3)]; return un(N)


def rabo(P, T):
    """A distância de cada ponto até a ponta do rabo, andando pela pele. Devolve quem é rabo, a altura (0 na raiz, 1 na ponta) e a linha do meio."""
    import heapq
    fora = P[:, 2] < -.12; cand = np.where(fora & (P[:, 1] < .1))[0]; ponta = cand[np.argmax(P[cand, 0] + .6 * P[cand, 1])]
    E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); viz = [[] for _ in P]
    for a, b in E: l = float(np.linalg.norm(P[a] - P[b])); viz[a].append((b, l)); viz[b].append((a, l))
    D = np.full(len(P), 1e9); D[ponta] = 0; f = [(0., ponta)]
    while f:
        d, i = heapq.heappop(f)
        if d > D[i] or d > 1.3: continue
        for j, l in viz[i]:
            if d + l < D[j]: D[j] = d + l; heapq.heappush(f, (d + l, j))
    return ponta, D


def grava(saida, P, T, U):
    N = normais(P, T); chave = np.concatenate([T.reshape(-1, 1), (U.reshape(-1, 2) * 1e6).round()], 1).astype(np.int64); _, i, inv = np.unique(chave, axis=0, return_index=True, return_inverse=True); de = T.reshape(-1)[i]
    partes = [P[de].astype('<f4'), N[de].astype('<f4'), U.reshape(-1, 2)[i].astype('<f4'), inv.ravel().astype('<u4')]; b, vs = b'', []
    for k, x in enumerate(partes): vs.append({'buffer': 0, 'byteOffset': len(b), 'byteLength': x.nbytes, 'target': 34963 if k == 3 else 34962}); b += x.tobytes(); b += b'\0' * (-len(b) % 4)
    g = {'asset': {'version': '2.0'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': 'menina'}], 'materials': [{'pbrMetallicRoughness': {'baseColorFactor': [.7, .66, .6, 1], 'metallicFactor': 0, 'roughnessFactor': .9}}],
         'meshes': [{'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2}, 'indices': 3, 'material': 0}]}], 'buffers': [{'byteLength': len(b)}], 'bufferViews': vs,
         'accessors': [{'bufferView': 0, 'componentType': 5126, 'count': len(de), 'type': 'VEC3', 'min': partes[0].min(0).tolist(), 'max': partes[0].max(0).tolist()}, {'bufferView': 1, 'componentType': 5126, 'count': len(de), 'type': 'VEC3'}, {'bufferView': 2, 'componentType': 5126, 'count': len(de), 'type': 'VEC2'}, {'bufferView': 3, 'componentType': 5125, 'count': T.size, 'type': 'SCALAR'}]}
    j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    Path(saida).write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(b)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(b), b'BIN\0') + b); return de


def cabeca(P, T, U):
    """Divide e alisa a cabeça duas vezes: a malha do gerador gasta os triângulos no pelo do braço e deixa a cara facetada."""
    for y0, z0 in ((.5, -.2), (.5, .2)):       # a segunda vez só na frente, onde tá o rosto
        onde = S(y0, y0 + .03, P[:, 1]) * (S(z0, z0 + .03, P[:, 2]) if z0 > 0 else 1.); P, T, U, _ = divide(P, T, U, onde)
    return P, T, U


def olho(P, T, x, y, r=.037):                  # onde havia um olho torto e um chato entram duas bolas iguais, deitadas na pele daquele ponto, com a pálpebra em volta
    for s in (-1, 1):
        N = normais(P, T); f = np.where((np.hypot(P[:, 0] - s * x, P[:, 1] - y) < r * .8) & (P[:, 2] > .1))[0]; c = P[f].mean(0); n = un(N[f].mean(0)); n = un(n + np.array([0, .06, .25])); t1 = un(np.cross([0, 1., 0], n)); t2 = np.cross(n, t1)
        d = P - c; a, b, h = d @ t1, d @ t2, d @ n; u = np.hypot(a, b * 1.04) / r; perto = (u < 2.1) & (np.abs(h) < .07); q = np.where(perto)[0]; k_ = q[(u[q] > 1.4)]; M = lambda i: np.c_[np.ones(len(i)), a[i], b[i], a[i] ** 2, b[i] ** 2, a[i] * b[i]]
        k = np.linalg.lstsq(M(k_), h[k_], rcond=None)[0]; base = M(q) @ k; v = u[q]; bola = .024 * np.sqrt(np.clip(1 - v * v, 0, 1)) - .007 * (1 - S(.82, 1.04, v)); rim = .0045 * np.exp(-((v - 1.2) / .16) ** 2)
        w = 1 - S(1.4, 2.05, v); P[q] += n * ((base + bola + rim - h[q]) * w)[:, None]
    return P


def focinho(P, D=.125, sobe=.05):              # cunha, não cano: a testa desce até o nariz e a ponta arrebita
    B, L = np.array([0, .655, .235]), np.array([0, -.048, .17]); L2 = L @ L; s = ((P - B) @ L) / L2; topo = 1 - S(.76, .9, P[:, 1]); frente = P[:, 1] > .5
    t = np.clip((s + .12) / .9, 0, 1); h = np.where(frente, t ** 1.35, 0) * (.45 + .55 * topo)
    baixo = S(0, .012, .9105 - (P[:, 1] + P[:, 2])) * S(.3, .5, s)                       # o lábio de baixo fica um pouco atrás do nariz
    meio = B + np.clip(s, 0, 1.2)[:, None] * L; fino = np.where(frente, 1 - .13 * np.sin(np.pi * np.clip((s - .1) / .75, 0, 1)) * topo - .1 * S(.74, .86, s), 1)[:, None]; r = P - meio; r -= (r @ un(L))[:, None] * un(L); Q = P + r * (fino - 1)
    ponta = S(.84, .98, s) * np.clip(1 - (np.linalg.norm(r, axis=1) / .05) ** 2, 0, 1)   # o nariz é uma bolinha, não um disco: chato, lia como porco
    Q[:, 2] += D * h * (1 - .16 * baixo) + .02 * ponta; Q[:, 1] += sobe * h ** 2 + .01 * ponta; return Q


def orelha(P, k=.62):                          # pequena, redonda e mais baixa
    for s in (-1, 1):
        c = np.array([s * .165, .845, .055]); q = (P[:, 0] * s > .09) & (P[:, 1] > .74) & (P[:, 2] > -.06) & (P[:, 2] < .16); cr = np.array([0, .72, .1]); e = np.linalg.norm((P - cr) / np.array([.222, .215, .21]), axis=1) - 1
        w = np.where(q, S(.0, .12, e), 0)[:, None]; P = P * (1 - w) + (c + (P - c) * k + np.array([s * .004, -.012, 0])) * w
    return P


def curva(Q, n):                               # Catmull-Rom pelos pontos, com passo igual
    Q = np.array(Q, float); E = np.concatenate([[2 * Q[0] - Q[1]], Q, [2 * Q[-1] - Q[-2]]]); X = []
    for i in range(1, len(E) - 2):
        a, b, c, d = E[i - 1:i + 3]
        for t in np.linspace(0, 1, 40, endpoint=False): X.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    X = np.array(X + [Q[-1]]); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X, axis=0), axis=1))]; u = np.linspace(0, l[-1], n); return np.stack([np.interp(u, l, X[:, k]) for k in range(3)], 1), l[-1]


def quadros(C):                                # um par de eixos que anda pela curva sem rodar sozinho
    t = un(np.gradient(C, axis=0)); a = np.cross(t[0], [0, 0, 1.]); A = [un(a)]
    for i in range(1, len(C)): v = A[-1] - (A[-1] @ t[i]) * t[i]; A.append(un(v))
    A = np.array(A); return t, A, np.cross(t, A)


def levanta_rabo(P, D, corte=.6):
    """Tira o rabo da linha onde ele nasceu (caído e virado pro lado) e põe noutra: comprido, fino, subindo até a altura da cabeça."""
    n = 200; anel = np.array([P[np.abs(D - d) < .02].mean(0) for d in np.arange(corte + .06, .02, -.04)] + [P[D < .03].mean(0)])
    for _ in range(3): anel[1:-1] = anel[1:-1] * .5 + (anel[:-2] + anel[2:]) * .25
    V, _ = curva(anel, n); ini, dire = V[0], un(V[8] - V[0]); novo = [ini, ini + dire * .11, (.335, -.64, -.34), (.43, -.5, -.44), (.455, -.22, -.49), (.42, .1, -.5), (.36, .4, -.49), (.34, .66, -.49), (.38, .84, -.53)]
    W, comp = curva(novo, n); tv, av, bv = quadros(V); tw, aw, bw = quadros(W); gira = np.arctan2(np.cross(av[0], aw[0]) @ tv[0], av[0] @ aw[0]); aw, bw = aw * np.cos(gira) - bw * np.sin(gira), aw * np.sin(gira) + bw * np.cos(gira)
    q = np.where(D < corte + .12)[0]; i = np.array([np.argmin(((V - p) ** 2).sum(1)) for p in P[q]]); d = P[q] - V[i]; x, y, z = (d * av[i]).sum(1), (d * bv[i]).sum(1), (d * tv[i]).sum(1); t = i / (n - 1); e = .42 * t + .58 * t * t * (3 - 2 * t); i = np.round(e * (n - 1)).astype(int)  # estica mais no meio: a ponta continua redonda
    r = 1 - S(.02, .35, t) * .3; N = W[i] + aw[i] * (x * r)[:, None] + bw[i] * (y * r)[:, None] + tw[i] * z[:, None]
    w = (1 - S(corte - .02, corte + .1, D[q]))[:, None]; Q = P.copy(); Q[q] = P[q] * (1 - w) + N * w; T = np.full(len(P), -1.); T[q] = np.where(D[q] < corte + .1, e, -1); return Q, T, W


def cresce(P, k=1.13):                         # cabeça maior em cima do mesmo corpo: criança
    c = np.array([0, .5, .05]); w = S(.465, .6, P[:, 1])[:, None] * (np.abs(P[:, :1]) < .4) * (P[:, 2:] > -.25); return P * (1 - w) + (c + (P - c) * k + np.array([0, -.022, .012])) * w


def main():
    ent, sai = sys.argv[1:3]; g, b = le(ent); p = g['meshes'][0]['primitives'][0]; P0 = dados(g, b, p['attributes']['POSITION']).astype(float); U0 = dados(g, b, p['attributes']['TEXCOORD_0']).astype(float); I = dados(g, b, p['indices']).reshape(-1, 3).astype(int)
    P, inv = solda(P0); T = inv[I]; U = U0[I]; ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 2] != T[:, 0]); T, U = T[ok], U[ok]
    _, D = rabo(P, T); n0 = len(P); P, T, U = cabeca(P, T, U); D = np.r_[D, np.full(len(P) - n0, 9.)]
    queixo = S(.002, .013, .9105 - (P[:, 1] + P[:, 2])) * S(.255, .33, P[:, 2]) * (P[:, 1] < .625) * (P[:, 1] > .5)
    antes = P.copy(); P = focinho(P); P = orelha(P); P = olho(P, T, .116, .742); P, alt, linha = levanta_rabo(P, D); P = cresce(P); de = grava(sai, P, T, U)
    np.savez(Path(sai).with_suffix('.npz'), rabo=alt[de], queixo=queixo[de], linha=linha, antes=antes[de], P=P[de]); print(sai, len(T), 'triângulos', len(de), 'pontos', P.min(0).round(3), P.max(0).round(3), 'queixo', int((queixo > .5).sum()), 'rabo', int((alt >= 0).sum()))


if __name__ == '__main__': main()
