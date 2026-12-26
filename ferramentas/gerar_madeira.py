#!/usr/bin/env python3
"""Desenha a madeira e a tábua do jogo (arte/madeira.jpg, arte/tabua.jpg e os relevos), só com numpy e Pillow.

A madeira antiga tinha o veio em redemoinho, que de perto parecia tecido molhado. Aqui o veio corre reto no comprimento da peça,
com fibra fina, poro, anel largo e um ou outro nó. As duas imagens emendam nos quatro lados.

Uso: python3 ferramentas/gerar_madeira.py [pasta de saída]   (sem pasta, grava em arte/)
"""
import sys, os
import numpy as np
from PIL import Image

N = 1024
OUT = (sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'arte')).rstrip('/') + '/'


def ru(sx, sy=None, oit=4, p=.55, seed=0, n=N):
    """ruído que emenda: sx por sy células na primeira oitava"""
    sy = sy or sx; r = np.random.default_rng(seed); a = np.zeros((n, n), np.float32); amp = 1.; tot = 0.
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    for o in range(oit):
        cx, cy = min(int(sx * 2 ** o), n), min(int(max(1, sy * 2 ** o)), n); g = r.random((cy, cx)).astype(np.float32)
        u, v = xx * cx / n, yy * cy / n; i, k = u.astype(int), v.astype(int); fu, fv = u - i, v - k; fu, fv = fu * fu * (3 - 2 * fu), fv * fv * (3 - 2 * fv)
        i1, k1 = (i + 1) % cx, (k + 1) % cy; i, k = i % cx, k % cy
        a += amp * ((g[k, i] * (1 - fu) + g[k, i1] * fu) * (1 - fv) + (g[k1, i] * (1 - fu) + g[k1, i1] * fu) * fv); tot += amp; amp *= p
    a /= tot; return (a - a.min()) / (a.max() - a.min())


def borra(h, k=1):
    for _ in range(k): h = (h + np.roll(h, 1, 0) + np.roll(h, -1, 0) + np.roll(h, 1, 1) + np.roll(h, -1, 1)) / 5
    return h


def normal(h, f):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * f; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * f; l = np.sqrt(gx * gx + gy * gy + 1)
    return np.stack([-gx / l * .5 + .5, gy / l * .5 + .5, 1 / l * .5 + .5], -1) * 255


def rampa(v, cores):
    c = np.array(cores, np.float32); v = np.clip(v, 0, 1) * (len(c) - 1); i = np.minimum(v.astype(int), len(c) - 2); f = (v - i)[..., None]; return c[i] * (1 - f) + c[i + 1] * f


def grava(nome, rgb, q=84):
    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(OUT + nome + '.jpg', quality=q)


def madeira(seed, cores, aneis=7, nos=2):
    """devolve cor e altura. O veio corre de cima pra baixo."""
    y, x = np.mgrid[0:N, 0:N].astype(np.float32) / N; r = np.random.default_rng(seed)
    onda = ru(4, 1, 3, .5, seed) - .5                        # o veio verga devagar no comprimento
    fase = x * aneis + onda * 1.1; no = np.zeros((N, N), np.float32)
    for _ in range(nos):                                     # nó: o veio dá a volta nele
        cx, cy, rx, ry = r.uniform(.15, .85), r.uniform(.1, .9), r.uniform(.022, .034), r.uniform(.05, .08)
        dx, dy = (x - cx + .5) % 1 - .5, (y - cy + .5) % 1 - .5; d = (dx / rx) ** 2 + (dy / ry) ** 2
        fase += np.sign(dx) * .55 * np.exp(-d * .22); no = np.maximum(no, np.exp(-d * 1.6))
    anel = .5 + .5 * np.sin(fase * 2 * np.pi); anel = anel ** 1.6                      # faixa larga clara, risco escuro fino
    fibra = ru(150, 2, 3, .6, seed + 1); fibra2 = ru(46, 1, 3, .6, seed + 2); mancha = ru(3, 2, 3, .5, seed + 3)
    poro = np.clip((ru(300, 14, 2, .5, seed + 4) - .7) * 7, 0, 1)                      # tracinho escuro curto
    racha = np.clip((ru(60, 1, 3, .6, seed + 5) - .8) * 9, 0, 1) * np.clip((ru(2, 5, 2, .5, seed + 6) - .45) * 5, 0, 1)
    v = .36 * anel + .3 * fibra + .18 * fibra2 + .16 * mancha; v = (v - v.mean()) / v.std() * .2 + .52
    v = v - .2 * poro - .45 * no; cor = rampa(v, cores) * (1 - .7 * racha[..., None])
    return cor, borra(v * .55 - racha * .8 - poro * .15, 1)


if __name__ == '__main__':
    m, h = madeira(31, [(40, 28, 20), (82, 60, 43), (122, 93, 67), (160, 129, 96)], 6, 2)
    grava('madeira', m); grava('madeira_n', normal(h, 5), 82)
    # a tábua: seis réguas, cada uma cortada de um pedaço diferente do tronco, com junta de topo e duas cavilhas
    m0, h0 = madeira(41, [(62, 46, 33), (112, 86, 61), (152, 121, 87), (188, 156, 116)], 9, 3); m, h = m0.copy(), h0.copy(); r = np.random.default_rng(5)
    for i in range(6):
        a, b = i * N // 6, (i + 1) * N // 6; k = r.uniform(.8, 1.1); d = int(r.integers(N)); e = int(r.integers(N))
        m[:, a:b] = np.roll(np.roll(m0, e, 1)[:, a:b], d, 0) * k; h[:, a:b] = np.roll(np.roll(h0, e, 1)[:, a:b], d, 0)
        m[:, a:a + 3] *= .16; h[:, a:a + 3] -= .9; m[:, a + 3:a + 6] *= .7; y0 = int(r.integers(N))
        m[y0:y0 + 3, a:b] *= .18; h[y0:y0 + 3, a:b] -= .8
        yy, xx = np.mgrid[0:N, 0:N]
        for py in (y0 - 18, y0 + 21):
            for px in (a + 26, b - 26):
                dd = np.hypot(xx - px, (yy - py % N + N // 2) % N - N // 2); c = np.clip(1 - (dd - 4.2), 0, 1)[..., None]; m[:] = m * (1 - c) + np.array([36, 24, 16], np.float32) * c; h -= c[..., 0] * .25
    grava('tabua', m); grava('tabua_n', normal(h, 5), 82)
