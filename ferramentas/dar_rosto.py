#!/usr/bin/env python3
"""Dá boca que abre, pintura certa e (na menina) ossos no rabo a um personagem do Meshy.

O modelo gerado vem com a boca pintada: quem fala mexe a mão e o rosto fica parado. Aqui a malha é cortada na linha dos lábios, ganha
um fundo de boca, e o quanto cada ponto anda quando o queixo desce fica gravado no arquivo (o alvo "boca", que o jogo abre e fecha).
A pintura é acertada pelo lugar de cada ponto no corpo, sem gastar crédito, como no pintar_mascarado.py. O olho não é daqui: é uma bola
de verdade, com pálpebra, que o src/modelo.js põe no lugar do olho pintado.

Uso (depois do juntar_modelo.py, com --imagem 2048 --qualidade 95):
  python3 ferramentas/dar_rosto.py vo|menina junto.glb saida.glb [triângulos] [lado da imagem]
Pra menina precisa também do esculpida.npz que o esculpir_menina.py guarda:  --molde esculpida.npz
Precisa de numpy, Pillow e do simplificar.mjs (variável MESHOPT, como nos outros).
"""
import io, json, os, struct, subprocess, sys, tempfile
from pathlib import Path
from types import SimpleNamespace as Caixa
import numpy as np
from PIL import Image
AQUI = Path(__file__).resolve().parent; sys.path.insert(0, str(AQUI))
from preparar_objeto import dados, le
from pintar_objeto import degrau, lugares, luz, mistura, nuvem
from pintar_mascarado import tinge
from esculpir_menina import S, un, divide, normais


# ---------- a malha: ponto soldado, pintura por canto, peso de cada osso ----------
def abre(arq):
    g, b = le(arq); p = g['meshes'][0]['primitives'][0]; at = p['attributes']; ler = lambda i: dados(g, b, i).astype(float)
    P, U, I, J, W = ler(at['POSITION']), ler(at['TEXCOORD_0']), dados(g, b, p['indices']).astype(int).reshape(-1, 3), dados(g, b, at['JOINTS_0']).astype(int), ler(at['WEIGHTS_0']); W = W / np.maximum(1e-9, W.sum(1, keepdims=True))
    nomes = [g['nodes'][j]['name'].split(':')[-1] for j in g['skins'][0]['joints']]; D = np.zeros((len(P), len(nomes))); np.add.at(D, (np.arange(len(P))[:, None], J), W)
    _, i, inv = np.unique((P * 1e5).round().astype(int), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); T = inv[I]; ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 2] != T[:, 0])
    M = dados(g, b, g['skins'][0]['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float); osso = {k: np.linalg.inv(m) for k, m in zip(nomes, M)}
    return Caixa(g=g, b=b, P=P[i], T=T[ok], U=U[I][ok], W=D[i], X={}, nomes=nomes, osso=osso)


def redonda(m, onde):                          # divide e alisa um pedaço (o rosto), levando o peso dos ossos
    n = len(m.P); m.P, m.T, m.U, A = divide(m.P, m.T, m.U, onde); m.W = np.r_[m.W, m.W[A].mean(1)]
    for k, x in m.X.items(): m.X[k] = np.r_[x, x[A].mean(1)]


def alisa(m, onde, voltas=10, k=.6):           # cada ponto vai pro meio dos vizinhos: some babado, dobra e degrau
    E = np.unique(np.sort(np.concatenate([m.T[:, [0, 1]], m.T[:, [1, 2]], m.T[:, [2, 0]]]), 1), axis=0); g = np.zeros(len(m.P)); np.add.at(g, E.ravel(), 1)
    for _ in range(voltas):
        s = np.zeros_like(m.P); np.add.at(s, E[:, 0], m.P[E[:, 1]]); np.add.at(s, E[:, 1], m.P[E[:, 0]]); m.P += (s / np.maximum(1, g)[:, None] - m.P) * (k * onde)[:, None]


# ---------- a boca ----------
def corta(m, f, pode, aberta):
    """Corta a malha pela linha f = 0, só onde pode. f: por ponto, positivo no lábio de cima. aberta: que pedaço da linha descola (até o canto).
    Deixa em m: fio (a linha dos lábios em ordem, de um canto ao outro), gemeo (o par de baixo de cada ponto) e baixo (quem é do lado do queixo)."""
    f = f.astype(float).copy(); T = m.T; E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); E = E[pode[E].all(1) & (f[E[:, 0]] * f[E[:, 1]] < 0)]
    for a, b in E:                             # ponto que já tá quase na linha encosta nela: não sobra triângulo fininho
        if f[a] * f[b] >= 0: continue
        t = f[a] / (f[a] - f[b])
        if t < .14: m.P[a] += (m.P[b] - m.P[a]) * t; f[a] = 0
        elif t > .86: m.P[b] += (m.P[a] - m.P[b]) * (1 - t); f[b] = 0
    n = len(m.P); C = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); A, inv = np.unique(np.sort(C, 1), axis=0, return_inverse=True); inv = inv.ravel(); q = pode[A].all(1) & (f[A[:, 0]] * f[A[:, 1]] < 0); novo = np.full(len(A), -1); novo[q] = n + np.arange(q.sum())
    t = np.zeros(len(A)); t[q] = f[A[q, 0]] / (f[A[q, 0]] - f[A[q, 1]]); L = lambda x: np.concatenate([x, x[A[q, 0]] * (1 - t[q]).reshape(-1, *[1] * (x.ndim - 1)) + x[A[q, 1]] * t[q].reshape(-1, *[1] * (x.ndim - 1))])
    m.P, m.W = L(m.P), L(m.W); m.X = {k: L(x) for k, x in m.X.items()}; f = np.r_[f, np.zeros(q.sum())]; pode = np.r_[pode, np.ones(q.sum(), bool)]
    ar = inv.reshape(3, -1).T; M = novo[ar]; troca = C[:, 0].reshape(3, -1).T == A[ar][:, :, 0]; tt = np.where(troca, t[ar], 1 - t[ar])[..., None]; um = m.U * (1 - tt) + m.U[:, [1, 2, 0]] * tt; k = (M >= 0).sum(1); T2, U2 = [T[k == 0]], [m.U[k == 0]]
    def bota(sel, cantos): T2.append(np.stack([T[sel, i] if v == 'v' else M[sel, i] for v, i in cantos], 1)); U2.append(np.stack([m.U[sel, i] if v == 'v' else um[sel, i] for v, i in cantos], 1))
    for i in range(3):
        a, b, c = i, (i + 1) % 3, (i + 2) % 3; s = (k == 1) & (M[:, a] >= 0); bota(s, [('v', a), ('m', a), ('v', c)]); bota(s, [('m', a), ('v', b), ('v', c)])
        s = (k == 2) & (M[:, a] < 0); bota(s, [('m', b), ('v', c), ('m', c)]); bota(s, [('v', a), ('v', b), ('m', b)]); bota(s, [('v', a), ('m', b), ('m', c)])
    m.T, m.U = np.concatenate(T2), np.concatenate(U2); ok = (m.T[:, 0] != m.T[:, 1]) & (m.T[:, 1] != m.T[:, 2]) & (m.T[:, 2] != m.T[:, 0]); m.T, m.U = m.T[ok], m.U[ok]
    lado = np.sign(f[m.T].sum(1)); viz = {}    # a linha são as arestas com um triângulo de cada lado
    for t_, l in zip(m.T, lado):
        for i in range(3):
            a, b = t_[i], t_[(i + 1) % 3]
            if f[a] == 0 and f[b] == 0 and pode[a] and pode[b]: viz.setdefault((min(a, b), max(a, b)), []).append(l)
    liga = {}
    for (a, b), l in viz.items():
        if len(l) == 2 and l[0] * l[1] < 0: liga.setdefault(a, []).append(b); liga.setdefault(b, []).append(a)
    solto = set(liga); melhor = []             # o maior fio de pontos seguidos
    while solto:
        pilha, ilha = [next(iter(solto))], set()
        while pilha:
            v = pilha.pop()
            if v in ilha: continue
            ilha.add(v); pilha += [w for w in liga[v] if w not in ilha]
        solto -= ilha; pontas = [v for v in ilha if len(liga[v]) == 1] or [next(iter(ilha))]; fio, ant = [pontas[0]], None
        while True:
            prox = [w for w in liga[fio[-1]] if w != ant and w not in fio]
            if not prox: break
            ant = fio[-1]; fio.append(prox[0])
        if len(fio) > len(melhor): melhor = fio
    fio = np.array(melhor); ab = np.where(aberta(m.P[fio]))[0]; fio = fio[max(0, ab[0] - 1):ab[-1] + 2]; fio = fio if m.P[fio[0], 0] < m.P[fio[-1], 0] else fio[::-1]
    meio = fio[1:-1]; n = len(m.P); gemeo = {int(v): n + i for i, v in enumerate(meio)}; m.P = np.r_[m.P, m.P[meio]]; m.W = np.r_[m.W, m.W[meio]]; m.X = {k: np.r_[x, x[meio]] for k, x in m.X.items()}; f = np.r_[f, np.full(len(meio), -1e-9)]
    sub = np.arange(n + len(meio)); sub[meio] = n + np.arange(len(meio)); b = lado < 0; m.T[b] = sub[m.T[b]]; m.fio, m.gemeo, m.baixo, m.f = fio, gemeo, f < 0, f; return m


def abre_boca(m, eixo, graus, peso, fundo, filas=(.3, .65), folga=.005):
    """Quanto cada ponto anda com a boca toda aberta (m.D), e o fundo da boca: um céu e um chão, que se encontram na garganta."""
    canto = np.minimum(*[np.linalg.norm(m.P - m.P[i], axis=1) for i in m.fio[[0, -1]]]); a = np.radians(graus); H = np.asarray(eixo, float); R = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]); anda = lambda P: (P - H) @ R.T + H - P
    w = np.where(m.baixo, peso(m.P) * S(0, .055, canto), 0.); w[[m.fio[0], m.fio[-1]]] = 0; m.D = anda(m.P) * w[:, None]
    c = m.fio; d = np.array([m.gemeo.get(int(v), int(v)) for v in c]); n = len(c); F = np.asarray(fundo, float); osso = np.zeros(m.W.shape[1]); osso[m.nomes.index('Head')] = 1; cobre = lambda k: np.linspace(0, 1, n) * .46 + .02 + .5 * k; T, U = [], []
    for k, (borda, sobe) in enumerate(((c, folga), (d, -folga))):
        linhas = [borda]; w0 = w[borda]
        for s in filas:
            ini = len(m.P); Q = m.P[borda] * (1 - s) + F * s + np.array([0, sobe, 0]) * np.sin(np.pi * np.linspace(0, 1, n))[:, None]; m.P = np.r_[m.P, Q]; m.W = np.r_[m.W, m.W[borda] * (1 - s) + osso * s]; m.D = np.r_[m.D, anda(Q) * (w0 * (1 - s ** 2) if k else 0 * w0)[:, None]]; m.X = {q: np.r_[x, x[borda]] for q, x in m.X.items()}; linhas.append(np.arange(ini, ini + n))
        g = len(m.P); m.P = np.r_[m.P, F[None]]; m.W = np.r_[m.W, osso[None]]; m.D = np.r_[m.D, np.zeros((1, 3))]; m.X = {q: np.r_[x, x[borda[:1]]] for q, x in m.X.items()}; linhas.append(np.full(n, g)); v = [0, *filas, 1.]; folha, alto = [], 0.
        for j in range(len(linhas) - 1):
            for i in range(n - 1):
                q = [(j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i)]; i3 = [linhas[a][b] for a, b in q]; uv = [(cobre(k)[b], .06 + .88 * v[a]) for a, b in q]
                for t in ((0, 1, 2), (0, 2, 3)):
                    tri = [i3[z] for z in t]
                    if len(set(tri)) < 3: continue
                    no = np.cross(m.P[tri[1]] + m.D[tri[1]] - m.P[tri[0]] - m.D[tri[0]], m.P[tri[2]] + m.D[tri[2]] - m.P[tri[0]] - m.D[tri[0]]); alto += no[1]; folha.append((tri, [uv[z] for z in t]))
        p = 1 if (alto > 0) == (k == 1) else -1; T += [t[::p] for t, _ in folha]; U += [u[::p] for _, u in folha]     # o céu da boca olha pra baixo, o chão pra cima
    m.fino = np.r_[m.fino, np.zeros(len(m.P) - len(m.fino))]; m.boca = (len(m.T), len(T)); m.T = np.r_[m.T, np.array(T)]; m.U = np.r_[m.U, np.array(U, float)]; return m


def mancha_da_boca(m, tem, L):                 # procura um quadrado livre na imagem e pinta ali o céu, a língua e a garganta
    for lado in (96, 72, 56, 40, 28):
        k = lado * L // 2048; s = np.pad(np.cumsum(np.cumsum(tem.astype(np.int64), 0), 1), ((1, 0), (1, 0))); q = s[k:, k:] - s[:-k, k:] - s[k:, :-k] + s[:-k, :-k]; y, x = np.where(q == 0)
        if len(y): break
    else: sys.exit('não achei lugar na imagem pra pintar a boca')
    y, x = int(y[0]), int(x[0]); v, u = np.mgrid[0:k, 0:k] / (k - 1.); f = v[..., None]; f = np.clip(f * 1.9, 0, 1); ceu = np.array([92, 44, 40.]) * (1 - f) + np.array([16, 6, 6.]) * f; t = np.exp(-(((u % .5) / .5 - .5) / .3) ** 2)[..., None]; chao = (np.array([58, 24, 22.]) * (1 - t) + np.array([106, 44, 37.]) * t) * (1 - f) + np.array([16, 6, 6.]) * f
    a, n = m.boca; m.U[a:a + n] = np.stack([(x + 1 + m.U[a:a + n, :, 0] * (k - 2)) / L, (y + 1 + m.U[a:a + n, :, 1] * (k - 2)) / L], -1); return y, x, k, np.where((u < .5)[..., None], ceu, chao)


# ---------- receitas ----------
def escamas(P, tam, semente):                  # a casa mais perto e a segunda: serve de escama, placa de casco e barro rachado. Devolve 0 no meio, 1 na beira, e um número por casa
    s = np.random.default_rng(semente); B = np.floor(P / tam).astype(int); d1 = np.full(len(P), 9.); d2 = d1.copy(); quem = np.zeros(len(P))
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for dz in (-1, 0, 1):
                C = B + [dx, dy, dz]; h = (C[:, 0] * 73856093 ^ C[:, 1] * 19349663 ^ C[:, 2] * 83492791) & 0xffffff; r = np.stack([(h * k % 9973) / 9973. for k in (7919, 104729 % 9973, 3571)], 1); d = np.linalg.norm(P / tam - (C + .2 + .6 * r), axis=1); n = d < d1; d2 = np.where(n, d1, np.minimum(d2, d)); quem = np.where(n, r[:, 0], quem); d1 = np.minimum(d1, d)
    return np.clip(d1 / np.maximum(1e-6, d2), 0, 1), quem


def trama(a, b, fio):                          # pano grosso feito à mão: um fio por cima, um por baixo. a e b em metros do modelo
    i, j = np.floor(a / fio), np.floor(b / fio); u, v = a / fio - i - .5, b / fio - j - .5; cima = (i + j) % 2 == 0; alto = np.where(cima, np.cos(np.pi * u * .92) * (.72 + .28 * np.cos(np.pi * v)), np.cos(np.pi * v * .92) * (.72 + .28 * np.cos(np.pi * u))); return np.clip(alto, 0, 1)


def vo_forma(m):
    P = m.P; x, y, z = P.T; cab = S(1.5, 1.56, y) * (np.hypot(x / .26, (z - .3) / .34) < 1.05) * (m.W[:, m.nomes.index('Head')] + m.W[:, m.nomes.index('Neck')] > .5); redonda(m, cab)
    P = m.P; x, y, z = P.T; rosto = S(1.54, 1.57, y) * S(.3, .34, z) * (m.W[:, m.nomes.index('Head')] > .5); redonda(m, rosto); orbita(m, OLHO_VO)
    # o babado do tornozelo vira pele de perna: ela é bicho de corpo inteiro, não usa calça franzida
    P = m.P; x, y, z = P.T; perna = (y > .17) & (y < .47) & (np.hypot(abs(x) - .165, z - .235) < .17); alisa(m, perna * S(.17, .2, y) * (1 - S(.4, .47, y)), 26)
    P = m.P; ax = abs(P[:, 0]); f = P[:, 1] - np.interp(ax, [0, .03, .06, .1, .14, .17], [1.6185, 1.6215, 1.6255, 1.6275, 1.6285, 1.631]); pode = (ax < .19) & (abs(f) < .06) & (P[:, 2] > .38); corta(m, f, pode, lambda Q: abs(Q[:, 0]) < .143)
    m.fino = S(1.5, 1.56, m.P[:, 1]) * (m.W[:, m.nomes.index('Head')] > .4); abre_boca(m, (0, 1.625, .27), 17, lambda Q: S(.4, .5, Q[:, 2]) * S(1.515, 1.57, Q[:, 1]), (0, 1.622, .33))


def limpa(q, k=13):                           # tira o chuvisco de uma escolha feita pela cor: vale o que a maioria em volta diz
    p = k // 2; s = np.pad(np.cumsum(np.cumsum(np.pad(q, p, mode='edge').astype(np.int32), 0), 1), ((1, 0), (1, 0))); return (s[k:, k:] - s[:-k, k:] - s[k:, :-k] + s[:-k, :-k]) * 2 > k * k


def retalho(a, b, a0, b0, ha, hb, giro, tremor):  # um pano quadrado cortado à mão: distância até a beirada (negativo é dentro) e onde se está ao longo dela, pra costurar
    c, s = np.cos(giro), np.sin(giro); u, v = (a - a0) * c + (b - b0) * s, (b - b0) * c - (a - a0) * s; du, dv = abs(u) - ha, abs(v) - hb; return np.maximum(du, dv) + (tremor - .5) * .009, np.where(du > dv, v, u)


def eixo(P, olho):                             # olho: (meio, vira, sobe, raio). Pra cada ponto: distância até a reta do olhar e altura ao longo dela. Vale pros dois lados do rosto
    c, vira, sobe, _ = olho; v, s_ = np.radians(vira), np.radians(sobe); n = np.array([np.sin(v) * np.cos(s_), np.sin(s_), np.cos(v) * np.cos(s_)]); d = np.stack([abs(P[..., 0]), P[..., 1], P[..., 2]], -1) - c; h = d @ n; return np.sqrt(np.maximum(0, (d ** 2).sum(-1) - h ** 2)), h, n


def orbita(m, olho, funda=.45):                # o modelo gerado traz um calombo no lugar do olho pintado: cava a órbita, pra bola do olho assentar dentro da cabeça e não em cima dela
    c, _, _, R = olho; r, h, n = eixo(m.P, olho); cab = m.W[:, m.nomes.index('Head')] > .4; aro = cab & (r > R * .95) & (r < R * 1.25) & (abs(h) < R * 1.5); nivel = float(np.median(h[aro])); alvo = nivel - R * funda; k = np.where(cab & (abs(h) < R * 2), 1 - S(R * .98, R * 1.4, r), 0) * (h > alvo); m.P += (np.stack([np.sign(m.P[:, 0]) * n[0], np.full(len(m.P), n[1]), np.full(len(m.P), n[2])], 1)) * ((alvo - h) * k)[:, None]
    p = np.asarray(c) + n * (nivel - R * .5); print('olho: p', p.round(4).tolist(), 'raio', R, 'aro em', round(nivel, 4), 'pontos cavados', int((k > .01).sum())); return p


OLHO_VO = ((.1165, 1.7395, .42), 40, 0, .036)


def vo_partes(M, c):
    P = M.astype(float); x, y, z = P[..., 0], P[..., 1], P[..., 2]; ax = abs(x); L = luz(c); r, g, b = c[..., 0], c[..., 1], c[..., 2]; sat = c.max(-1) - c.min(-1); ell = np.hypot(x / .46, (z - .24) / .30); claro = limpa((L > np.where(y > 1.36, 122, 92)) & (sat < 62), 9); fi = np.arctan2(x, -(z - .02))
    barra = (y > .335) & (y < .515) & (z > -.07) & (ell > .87); pano = barra | claro & (y > .39) & (y < 1.5) & (z > -.07) & ~((ax > .36) & (z < .1) & (y > .8)); xale = limpa((r > g * 1.75) & (r > 46) & (y > .85) & (y < 1.68) & (ell + 9 * (y > 1.05) > .8) & ~((z > .36) & (y > 1.55))) & ~pano
    gola = claro & (y > 1.44) & (y < 1.7) & (z < .3) & ~pano; borda = (ax * .72 - y * .695); franja = ~xale & ~pano & (abs(borda + .52) < .05) & (y > .98) & (y < 1.46) & (z > .02) & (L > 26) & (r > g * 1.1)
    tronco = limpa((g > r * 1.03) & (y > 1.08) & (y < 1.56) & (z > .04) & (ax < .36)) & ~pano & ~xale; corda = (abs(y - (.97 - .018 * np.clip((abs(fi) - .7) / .5, 0, 1))) < .0145) & (z < .17) & ~((z > .02) & (ax < .3)); casco = (z < .1) & (y > .355) & (y < 1.69) & ~pano & ~xale & ~gola & ~franja & (ax < .56) & ~tronco & ~((ax < .16) & (y > 1.5) & (z > -.05)); casco &= ~((ax > .3) & (y > 1.2) & (y < 1.5) & (z > .05))
    return Caixa(P=P, L=L, pano=pano & ~corda, gola=gola, xale=xale, franja=franja, tronco=tronco & ~corda, casco=casco & ~corda, corda=corda, barra=barra, borda=borda, fi=fi)


def vo_pinta(m, M, c, tem):
    Q = vo_partes(M, c); P, L = Q.P, Q.L; x, y, z = P[..., 0], P[..., 1], P[..., 2]; ax = abs(x)
    if '--partes' in sys.argv:                 # pra conferir quem é quem antes de pintar
        for q, t in dict(pano=[230, 220, 190], gola=[120, 220, 220], xale=[220, 40, 40], franja=[240, 160, 40], tronco=[60, 200, 60], casco=[60, 60, 220], corda=[240, 60, 240]).items(): c[getattr(Q, q)] = t
        return c
    n, k = nuvem(P, .3, 3), nuvem(P, .06, 7); vis = tem; ang = np.arctan2(x, z - .12); pele = vis & ~(Q.pano | Q.gola | Q.xale | Q.franja | Q.tronco | Q.casco | Q.corda); cz = lambda q, cor, luzes=1.: np.asarray(cor, float) * np.asarray(luzes)[..., None] if np.ndim(luzes) else np.asarray(cor, float) * luzes
    # avental: algodão cru, fio grosso. O remendo é retalho da roupa de um vizinho; o ponto é de fio de cobre
    q = Q.pano | Q.gola; a, b = np.where(y < 1.1, ang * .42, x), y; T = trama(a, b, .0068); velho = limpa(limpa(Q.pano & (L < 151) & ~Q.barra & (y < .93) & (z > .24), 13), 31) | Q.pano & (y > .36) & (y < .6) & (x > .085) & (x < .262) & (z > .3)
    panos = [retalho(a, b, *q, nuvem(P, .03, 31 + i)) for i, q in enumerate(((-.218, .732, .062, .076, .07), (.262, .792, .056, .05, -.12), (.176, .468, .092, .098, .03), (-.40, .57, .05, .07, -.06), (.39, .55, .045, .056, .1)))]
    dist = np.stack([q[0] for q in panos]); qual = dist.argmin(0); dist = dist.min(0); rem = Q.pano & (dist < 0) & (y < .95); passo = np.take_along_axis(np.stack([q[1] for q in panos]), qual[None], 0)[0]
    miolo = np.clip(L / 150, .78, 1.12); miolo = np.where(velho | rem, 1.04, miolo); miolo = miolo + (1.04 - miolo) * degrau(.56, .5, y); base = np.array([198, 172, 128.]) * (.76 + .3 * T)[..., None] * (.93 + .12 * nuvem(P * [9, .6, 9], .3, 12))[..., None] * miolo[..., None] * (.9 + .16 * n)[..., None]
    cores = np.array([[104, 66, 46], [172, 92, 50], [66, 84, 76], [150, 118, 70], [124, 50, 36.]]); T2 = trama((a + b) * .7071, (a - b) * .7071, .0078); base = np.where(rem[..., None], cores[qual] * (.62 + .5 * T2)[..., None] * (.9 + .2 * n)[..., None], base); base = mistura(base, [60, 42, 28], .45 * (1 - degrau(.0, .006, abs(dist))) * Q.pano * (y < .95))
    ponto = Q.pano & (y < .95) & (abs(dist + .001) < .0085) & (passo / .021 % 1 < .42); base = np.where(ponto[..., None], np.array([206, 130, 70.]) * (.8 + .4 * k)[..., None], base)     # o ponto pega o retalho e o avental
    linha = Q.barra & (np.minimum(abs(y - .372 - .012 * np.sin(ang * 2)), abs(y - .39 - .012 * np.sin(ang * 2))) < .0036) & ~rem & ~ponto; base = np.where(linha[..., None], np.array([186, 108, 56.]) * (.55 + .7 * T)[..., None], base); base = mistura(base, [142, 78, 48], degrau(.47, .345, y) * (.2 + .55 * k) * .75 * ~linha)     # terra vermelha na barra
    c = np.where(q[..., None], base, c); cinto = Q.pano & (y > 1.05) & (y < 1.09); fio = .5 + .5 * np.sin((ang * .42 - y * .9) * 620); c = np.where(cinto[..., None], np.array([150, 108, 62.]) * (.55 + .55 * fio)[..., None], c)     # cordão torcido na cintura
    # xale: urucum queimado, tingido na panela (mancha), com três fios crus perto da franja
    s = Q.borda; T = trama((ax * .695 + y * .72), s, .0105); dye = np.array([140, 60, 32.]) * (.58 + .56 * T)[..., None] * (.78 + .36 * n)[..., None]; crus = (np.minimum(np.minimum(abs(s + .556), abs(s + .574)), abs(s + .612)) < .0048) & (z > .02); dye = np.where(crus[..., None], np.array([206, 176, 128.]) * (.6 + .5 * T)[..., None], dye); c = np.where(Q.xale[..., None], dye, c); tinge(c, Q.franja, [170, 128, 78], .9, (.45, 1.5))
    # peito: é o casco da frente dela, não uma blusa
    pl = np.array([178, 138, 84.]) * (.82 + .3 * n)[..., None] * (.92 + .14 * k)[..., None]; risco = np.minimum(np.minimum(abs(y - 1.2 - .02 * ax), abs(y - 1.375 + .1 * ax)), abs(x) + .004); pl = mistura(pl, [58, 40, 28], 1 - degrau(.004, .013, risco)); pl = mistura(pl, [92, 62, 40], .5 * degrau(.12, .3, ax)); c = np.where(Q.tronco[..., None], pl, c)
    # casco: placa escura com miolo amarelo e os anéis de cada ano. No meio das costas são cinco, dos lados quatro; na beirada fica a pintura que já veio, que acompanha o relevo
    fi = Q.fi; sem = [(0, h) for h in (1.52, 1.27, 1.0, .74, .5)] + [(l * .78, h) for l in (-1, 1) for h in (1.4, 1.14, .87, .61)] + [(l * 1.42, h) for l in (-1, 1) for h in (1.52, 1.3, 1.08, .86, .66, .48)]; raio = .47 * np.sqrt(np.clip(1 - ((y - 1.0) / .68) ** 2, .12, 1)); d = np.stack([np.hypot((fi - f) * raio, (y - h) * (1. if abs(f) < 1 else 1.25)) for f, h in sem]) + .018 * (nuvem(P, .12, 9) - .5); o = np.sort(d, 0); t = o[0] / np.maximum(1e-4, o[0] + o[1]) * 2; meio = 1 - degrau(1.12, 1.34, abs(fi))
    anel = .5 + .5 * np.sin(t * 34 + 2.2 * (k - .5)); placa = np.array([52, 38, 28.]) * (.72 + .5 * anel)[..., None]; miolo = 1 - degrau(.2, .5, t + (nuvem(P, .035, 5) - .5) * .28); placa = mistura(placa, np.array([188, 128, 48.]), miolo * (.82 + .18 * anel)); placa = mistura(placa, [120, 74, 34], (1 - degrau(.42, .74, t)) * (1 - miolo) * .6); placa = mistura(placa, [20, 15, 12], degrau(.88, .985, t) * .92); velho = c * np.array([1.12, .98, .8]); c = np.where(Q.casco[..., None], velho + (placa * (.86 + .24 * n)[..., None] - velho) * meio[..., None], c)
    fio = .5 + .5 * np.sin((fi * .5 + y * 1.4) * 420); no = np.hypot(ax - .372, y - .965) < .034; c = np.where(Q.corda[..., None], np.where(no[..., None], np.array([120, 58, 32.]) * (.8 + .4 * k)[..., None], np.array([146, 110, 66.]) * (.5 + .6 * fio)[..., None]), c)
    # pele: cinza quente. Escama vermelha e amarela na testa, no braço e na perna: é jabuti-piranga
    laranja = pele & (c[..., 0] > c[..., 2] * 1.75) & (c[..., 0] > 62); c = np.where((pele & ~laranja)[..., None], c * np.array([1.34, 1.16, .98]) + [9, 6, 3], c); c = np.where((laranja & (y > 1.4))[..., None], c * np.array([1.02, .93, .82]), c); idx = np.where(pele & (y < 1.5)); e = P[idx]; membro = (abs(e[:, 0]) > .42) | (e[:, 1] < .46)
    t, quem = escamas(e, .052, 4); cor = c[idx]; cor *= (1.06 - .5 * degrau(.78, .97, t) * membro)[:, None]; ponta = np.where(e[:, 1] < .5, degrau(-.05, .22, e[:, 2]), degrau(.1, .24, e[:, 2])); viva = membro * (quem > .62) * (1 - degrau(.42, .86, t)) * ponta; cor = mistura(cor, np.where((quem > .72)[:, None], [176, 72, 38], [184, 122, 56]), viva * .74)
    unha = (cor[:, 0] > cor[:, 2] * 1.9) & (cor[:, 0] > 105) & ((e[:, 1] < .13) | (abs(e[:, 0]) > .78)) & (viva < .2); cor[unha] = cor[unha] * [.78, .8, .92]; c[idx] = cor
    R = OLHO_VO[3]; d = eixo(P, OLHO_VO)[0]; tampa = pele & (y > 1.6) & (z > .3); c = np.where(tampa[..., None], mistura(c, np.array([58, 45, 34.]) * (.8 + .4 * k)[..., None], 1 - degrau(R * .95, R * 1.5, d)), c); return c


# ---------- a menina ----------
OLHO_MENINA = ((.137, 1.706, .2845), 42, 10, .043)


def menina_forma(m):
    d = np.load(sys.argv[sys.argv.index('--molde') + 1]); A = d['P'] - d['P'].min(0) * [0, 1, 0]; A = A + np.array([0, 0, (m.P[:, 2].min() + m.P[:, 2].max() - A[:, 2].min() - A[:, 2].max()) / 2]); A[:, 0] += (m.P[:, 0].min() + m.P[:, 0].max() - A[:, 0].min() - A[:, 0].max()) / 2     # a peça esculpida, no lugar em que o Meshy devolveu
    ordem = np.argsort(A[:, 1]); alt = A[ordem, 1]; perto = np.empty(len(m.P), int); longe = 0.
    for i, p in enumerate(m.P):
        a, b = np.searchsorted(alt, [p[1] - 2e-3, p[1] + 2e-3]); c = ordem[a:b]; e = ((A[c] - p) ** 2).sum(1); perto[i] = c[np.argmin(e)]; longe = max(longe, float(e.min()))
    print('casou com o molde, erro maior', round(longe ** .5, 5)); m.X['antes'] = d['antes'][perto]; m.X['rabo'] = d['rabo'][perto][:, None]
    orbita(m, OLHO_MENINA); B = m.X['antes']; f = B[:, 1] + B[:, 2] - .9105; corta(m, f, (abs(f) < .05) & (B[:, 2] > .29) & (B[:, 1] > .5) & (B[:, 1] < .7) & (abs(B[:, 0]) < .13) & (B[:, 1] < .66), lambda Q: Q[:, 2] > .407)
    m.fino = S(1.44, 1.5, m.P[:, 1]) * (m.P[:, 2] > -.2) * .5; abre_boca(m, (0, 1.545, .2), 15, lambda Q: S(.33, .44, Q[:, 2]) * S(1.44, 1.5, Q[:, 1]), (0, 1.565, .33)); rabo(m, d['linha'] + (A[0] - d['P'][0]))


def rabo(m, linha, quantos=7):                 # ossos no rabo: o modelo vem sem nenhum, e ela mostra o rabo antes de sair da moita
    n = len(linha); t = np.linspace(0, 1, quantos + 1)[:-1] * .97; p = linha[(t * (n - 1)).round().astype(int)]; nomes = [f'Rabo{i + 1}' for i in range(quantos)]; nos = json.loads(json.dumps(m.g['nodes'])); juntas = list(m.g['skins'][0]['joints']); q = m.osso['Hips']; pai = next(i for i, x in enumerate(nos) if x.get('name', '').endswith('Hips'))
    for i, k in enumerate(nomes):
        M = np.eye(4); M[:3, 3] = p[i]; local = np.linalg.inv(q) @ M; no = {'name': k, 'matrix': local.T.ravel().tolist()} if i == 0 else {'name': k, 'translation': local[:3, 3].tolist()}; nos.append(no); nos[pai].setdefault('children', []).append(len(nos) - 1); pai = len(nos) - 1; juntas.append(pai); m.osso[k] = M; q = M
    e = m.X['rabo'][:, 0]; quem = e >= 0; pos = np.clip(e / .97 * quantos, 0, quantos - .001); W = np.zeros((len(e), quantos)); lin = np.arange(len(e)); b = np.floor(pos - .5); fr = pos - .5 - b; i0, i1 = np.clip(b, 0, quantos - 1).astype(int), np.clip(b + 1, 0, quantos - 1).astype(int); np.add.at(W, (lin, i0), 1 - fr); np.add.at(W, (lin, i1), fr)
    raiz = np.where(quem, S(0, .07, e), 0)[:, None]; m.W = np.c_[m.W * (1 - raiz), W * raiz]; m.nomes = m.nomes + nomes; m.nos, m.juntas = nos, juntas


def menina_pinta(m, M, c, tem):
    P = M.astype(float); x, y, z = P[..., 0], P[..., 1], P[..., 2]; ax = abs(x); L = luz(c); sat = c.max(-1) - c.min(-1); n, k = nuvem(P, .3, 3), nuvem(P, .06, 7); a0, nb = m.boca; fora = np.r_[np.arange(a0), np.arange(a0 + nb, len(m.T))]; cauda = lugares(np.repeat(m.X['rabo'][m.T[fora]].reshape(-1, 1), 3, 1), m.U[fora].reshape(-1, 2), np.arange(len(fora) * 3), c.shape[0])[0][..., 0] > .012; saia = (z < -.05) & (y > .5) & (y < 1.12) & ~cauda
    claro = (limpa((L > 112) & (sat < 78), 9) | saia & limpa((L > 84) & (sat < 96), 25)) & (y > .5) & (y < 1.52) & ~cauda; tiras = (z < -.03) & (y > 1.04) & (y < 1.47) & (abs(ax - (.048 + (y - 1.2) * .24)) < .0135); alca = claro & (y > 1.345) & (y < 1.482) & (ax > .1) & (z > -.03) | tiras; peito = claro & ~alca & (y > 1.375 - .1 * ax) & (z > -.03); pano = claro & ~alca & ~peito & (y < 1.4)
    if '--partes' in sys.argv: c[pano] = [230, 220, 190]; c[alca] = [220, 40, 40]; c[peito] = [40, 200, 60]; return c
    # vestido: algodão cru grosso, barra de fio mais escuro e terra vermelha de quem senta no chão
    ang = np.arctan2(x, z + .02); a, b = ang * .27, y; T = trama(a, b, .0078); base = np.array([204, 180, 138.]) * (.74 + .33 * T)[..., None] * (.93 + .12 * nuvem(P * [9, .6, 9], .3, 12))[..., None] * np.clip(L / 190, .72, 1.08)[..., None] * (.92 + .13 * n)[..., None]
    faixa = (y > .628) & (y < .664); base = np.where(faixa[..., None], np.array([134, 88, 50.]) * (.62 + .5 * trama(a, b, .009))[..., None], base); base = mistura(base, [142, 78, 48], degrau(.86, .56, y + (n - .5) * .16) * (.45 + .35 * k) * .62); c = np.where(pano[..., None], base, c)
    volta = .5 + .5 * np.sin((y * 1.1 - z * 1.3 + ax * 1.2) * 330); c = np.where(alca[..., None], np.array([196, 164, 112.]) * (.55 + .55 * volta)[..., None], c)
    tinge(c, peito, [206, 184, 148], .8, (.6, 1.25))
    # pelo: menos laranja, mais castanho; o claro do focinho puxa pro creme
    pelo = tem & ~pano & ~alca & ~peito; quente = pelo & (c[..., 0] > c[..., 2] * 1.7) & ~cauda; c = np.where(quente[..., None], c * np.array([.95, .93, 1.06]) * (.86 + .24 * k)[..., None], c); branco = pelo & (L > 118) & (sat < 70) & (y > 1.45); c = np.where(branco[..., None], c * np.array([1.04, .97, .85]), c)
    R = OLHO_MENINA[3]; d = eixo(P, OLHO_MENINA)[0]; c = np.where(((y > 1.55) & (z > .1))[..., None], mistura(c, np.array([54, 36, 26.]) * (.8 + .4 * k)[..., None], 1 - degrau(R * 1.05, R * 1.4, d)), c); return c


RECEITA = {'vo': (vo_forma, vo_pinta), 'menina': (menina_forma, menina_pinta)}


# ---------- sai pro jogo ----------
class Saida:
    def __init__(self): self.b, self.v, self.a = bytearray(), [], []
    def ver(self, d, alvo=None, passo=None):
        while len(self.b) % 4: self.b.append(0)
        self.v.append({'buffer': 0, 'byteOffset': len(self.b), 'byteLength': len(d), **({'target': alvo} if alvo else {}), **({'byteStride': passo} if passo else {})}); self.b += d; return len(self.v) - 1
    def guarda(self, m, tipo, comp, alvo=34962, passo=None, norm=False, lim=False):
        self.a.append({'bufferView': self.ver(m.tobytes(), alvo, passo), 'componentType': comp, 'count': len(m), 'type': tipo, **({'normalized': True} if norm else {}), **({'min': m.min(0).tolist(), 'max': m.max(0).tolist()} if lim else {})}); return len(self.a) - 1
    def espalhado(self, D):                    # quase todo ponto fica parado quando a boca abre: guarda só quem anda
        q = np.where(np.abs(D).max(1) > 1e-5)[0]; v = D[q].astype('<f4'); i = self.ver(q.astype('<u2').tobytes()); j = self.ver(v.tobytes()); self.a.append({'componentType': 5126, 'count': len(D), 'type': 'VEC3', 'min': np.minimum(0, v.min(0)).tolist(), 'max': np.maximum(0, v.max(0)).tolist(), 'sparse': {'count': len(q), 'indices': {'bufferView': i, 'componentType': 5123}, 'values': {'bufferView': j}}}); return len(self.a) - 1
    def grava(self, arq, g):
        while len(self.b) % 4: self.b.append(0)
        g.update(asset={'version': '2.0', 'generator': 'dar_rosto.py'}, buffers=[{'byteLength': len(self.b)}], bufferViews=self.v, accessors=self.a); js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
        Path(arq).write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(self.b)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(self.b), b'BIN\x00') + bytes(self.b))


def quatro(W):                                 # os quatro ossos que mais mandam, em números de um byte
    o = np.argsort(-W, axis=1)[:, :4]; w = np.take_along_axis(W, o, 1); w = w / np.maximum(1e-9, w.sum(1, keepdims=True)); w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1); return np.where(w8 > 0, o, 0).astype('u1'), w8.astype('u1')


def main():
    arg = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and sys.argv[i - 1] not in ('--molde',)]
    if len(arg) < 3 or arg[0] not in RECEITA: sys.exit(__doc__)
    quem, entra, sai = arg[:3]; tri = int(arg[3]) if len(arg) > 3 else 14000; lado = int(arg[4]) if len(arg) > 4 else 1024; m = abre(entra); g, b = m.g, m.b; forma, pinta = RECEITA[quem]; forma(m)
    v = g['bufferViews'][g['images'][0]['bufferView']]; im = Image.open(io.BytesIO(b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])).convert('RGB'); L = im.size[0]; cor = np.asarray(im).astype(np.float32)
    a, nb = m.boca; fora = np.r_[np.arange(a), np.arange(a + nb, len(m.T))]; M, tem = lugares(m.P[m.T[fora]].reshape(-1, 3), m.U[fora].reshape(-1, 2), np.arange(len(fora) * 3), L); y, x, k, mancha = mancha_da_boca(m, tem, L); cor = pinta(m, M, cor, tem); cor[y:y + k, x:x + k] = mancha
    N = normais(m.P, m.T); chave = np.c_[m.T.reshape(-1, 1), (m.U.reshape(-1, 2) * 1e6).round()].astype(np.int64); _, i, inv = np.unique(chave, axis=0, return_index=True, return_inverse=True); de = m.T.reshape(-1)[i]; o, w8 = quatro(m.W[de]); trava = np.zeros(len(m.P), 'f4'); trava[m.fio] = 1; trava[list(m.gemeo.values())] = 1; trava[m.T[a:a + nb].ravel()] = 1
    with tempfile.TemporaryDirectory() as tmp:
        t = Saida(); f4 = lambda q: q.astype('<f4'); t.grava(f'{tmp}/a.glb', {'meshes': [{'primitives': [{'attributes': {'POSITION': t.guarda(f4(m.P[de]), 'VEC3', 5126, lim=True), 'NORMAL': t.guarda(f4(N[de]), 'VEC3', 5126), 'TEXCOORD_0': t.guarda(f4(m.U.reshape(-1, 2)[i]), 'VEC2', 5126), 'JOINTS_0': t.guarda(o, 'VEC4', 5121), 'WEIGHTS_0': t.guarda(w8, 'VEC4', 5121, norm=True), '_BOCA': t.guarda(f4(m.D[de]), 'VEC3', 5126), '_TRAVA': t.guarda(trava[de].reshape(-1, 1), 'SCALAR', 5126), '_FINO': t.guarda(f4((1 + 6 * getattr(m, 'fino', np.zeros(len(m.P))))[de]).reshape(-1, 1), 'SCALAR', 5126)}, 'indices': t.guarda(inv.ravel().astype('<u4').reshape(-1, 1), 'SCALAR', 5125, 34963)}]}]})
        r = subprocess.run(['node', str(AQUI / 'simplificar.mjs'), f'{tmp}/a.glb', f'{tmp}/b.glb', str(tri)], capture_output=True, text=True)
        if r.returncode: sys.exit(r.stderr)
        print(r.stdout.strip()); g2, b2 = le(f'{tmp}/b.glb'); b2 = bytes(b2)
    q = g2['meshes'][0]['primitives'][0]; at = q['attributes']; P2, N2, U2, J2, W2, D2 = [dados(g2, b2, at[c]) for c in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0', '_BOCA')]; I2 = dados(g2, b2, q['indices']).ravel(); f = Saida(); n4 = np.zeros((len(N2), 4), 'i1'); n4[:, :3] = np.round(N2 * 127)
    prim = {'attributes': {'POSITION': f.guarda(P2.astype('<f4'), 'VEC3', 5126, lim=True), 'NORMAL': f.guarda(n4, 'VEC3', 5120, passo=4, norm=True), 'TEXCOORD_0': f.guarda(np.round(np.clip(U2, 0, 1) * 65535).astype('<u2'), 'VEC2', 5123, norm=True), 'JOINTS_0': f.guarda(J2.astype('u1'), 'VEC4', 5121), 'WEIGHTS_0': f.guarda(W2.astype('u1'), 'VEC4', 5121, norm=True)}, 'indices': f.guarda(I2.astype('<u2').reshape(-1, 1), 'SCALAR', 5123, 34963), 'material': 0, 'targets': [{'POSITION': f.espalhado(D2)}]}
    nos = json.loads(json.dumps(g['nodes'])); pele = dict(g['skins'][0]); ossos = m.osso
    pele['inverseBindMatrices'] = f.guarda(np.stack([np.linalg.inv(ossos[k]) for k in m.nomes]).transpose(0, 2, 1).astype('<f4').reshape(-1, 16), 'MAT4', 5126, None); pele['joints'] = m.juntas if hasattr(m, 'juntas') else g['skins'][0]['joints']; nos = m.nos if hasattr(m, 'nos') else nos
    anim = []; vistos = {}
    for an in g.get('animations', []):         # um quadro sim, um não, e o giro em número curto: o movimento fica igual e o arquivo cai pela metade
        novo = {'name': an['name'], 'samplers': [], 'channels': []}
        for ch in an['channels']:
            s = an['samplers'][ch['sampler']]; t = dados(g, b, s['input']).ravel(); d = dados(g, b, s['output']); e = np.unique(np.r_[np.arange(0, len(t), 2), len(t) - 1]) if len(t) > 40 else np.arange(len(t)); chave = (t[e].tobytes())
            if chave not in vistos: vistos[chave] = f.guarda(t[e].astype('<f4').reshape(-1, 1), 'SCALAR', 5126, None, lim=True)
            giro = ch['target']['path'] == 'rotation'; novo['samplers'].append({'input': vistos[chave], 'output': f.guarda(np.round(d[e] * 32767).astype('<i2'), 'VEC4', 5122, None, norm=True) if giro else f.guarda(d[e].astype('<f4'), 'VEC3', 5126, None), 'interpolation': 'LINEAR'}); novo['channels'].append({'sampler': len(novo['samplers']) - 1, 'target': ch['target']})
        anim.append(novo)
    foto = Image.fromarray(np.clip(cor, 0, 255).astype('u1')); foto = foto.resize((lado, lado), Image.LANCZOS) if lado != L else foto; fim = io.BytesIO(); foto.save(fim, 'JPEG', quality=86, optimize=True)
    fora = {'scene': 0, 'scenes': g['scenes'], 'nodes': nos, 'skins': [pele], 'materials': [{'name': quem, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .92}}], 'textures': [{'source': 0, 'sampler': 0}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}], 'images': [{'mimeType': 'image/jpeg', 'bufferView': f.ver(fim.getvalue())}],
            'meshes': [{'name': quem, 'primitives': [prim], 'weights': [0], 'extras': {'targetNames': ['boca']}}], 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], **({'animations': anim} if anim else {})}
    f.grava(sai, fora); print(sai, round(Path(sai).stat().st_size / 1024), 'KB;', len(I2) // 3, 'triângulos,', len(P2), 'pontos,', int((np.abs(D2).max(1) > 1e-5).sum()), 'mexem com a boca; fio dos lábios', len(m.fio), 'pontos, cantos', m.P[m.fio[[0, -1]]].round(3).tolist())


if __name__ == '__main__': main()
