# Ramos, frondes e capim do jogo: folha por folha, com cor, transparência e relevo. Tudo desenhado por código, sem foto.
import numpy as np, cv2, math, os, sys
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/gera2/'
R = np.random.RandomState(11)
def ruido(h, w, c, seed): r = np.random.RandomState(seed).rand(max(2, h // c + 2), max(2, w // c + 2)).astype(np.float32); return cv2.resize(r, (w, h), interpolation=cv2.INTER_CUBIC)
def alisa(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def folha(L, W, larg, cor, nerv, nn=9, ang=.55, seed=0, mancha=.12, nf_=.22):
    """folha deitada: base em x=0, ponta em x=L. larg(t) = meia largura (0..1)"""
    y, x = np.mgrid[0:W, 0:L].astype(np.float32); t = x / (L - 1); v = (y - W / 2) / (W / 2)
    w = np.maximum(larg(np.clip(t, 0, 1)), 1e-3); s = v / w; a = np.abs(s)
    ond = .025 * np.sin(t * 60 + seed); alfa = alisa(1.0, .93, a + ond * (a > .5)) * (t > .004) * (t < .996)
    fase = (t - a * w * ang * W / L * 1.5) * nn; d = np.abs(fase - np.round(fase)); fina = np.exp(-(d / .06) ** 2) * alisa(.98, .5, a) * alisa(0, .05, a); meio = np.exp(-(np.abs(v) * W / 2 / (W * .013 + 1.1 * (1 - t))) ** 2)
    n1 = ruido(W, L, 14, seed + 1); n2 = ruido(W, L, 40, seed + 2); alto = .55 * (1 - (a - .5) ** 2 * 1.6) + .10 * np.cos(fase * 6.283) * alisa(0, .2, a) - .30 * meio
    c = np.array(cor, np.float32)[None, None] * (1 + mancha * (n1 - .5)[..., None] * 2 + mancha * 1.3 * (n2 - .5)[..., None] * 2)
    c *= (.86 + .22 * alisa(0, .7, a))[..., None]; c = c * (1 - (nf_ * fina + .7 * meio)[..., None]) + np.array(nerv, np.float32) * (nf_ * fina + .7 * meio)[..., None]
    c *= (1 + .10 * np.cos(fase * 6.283) * alisa(0, .2, a))[..., None]
    b = alisa(.9, 1, a) * .3 + alisa(.94, 1, t) * .35; c = c * (1 - b[..., None]) + np.array([150, 135, 60], np.float32) * b[..., None]
    k = W * .22; gx = cv2.Sobel(alto, cv2.CV_32F, 1, 0, ksize=3) / 8 * k; gy = cv2.Sobel(alto, cv2.CV_32F, 0, 1, ksize=3) / 8 * k
    nz = np.dstack([-gx, -gy, np.ones_like(gx)]); nz /= np.linalg.norm(nz, axis=2, keepdims=True)
    return np.clip(c, 0, 255), alfa.astype(np.float32), nz.astype(np.float32)

class Tela:
    def __init__(s, w, h=None): h = h or w; s.w, s.h = w, h; s.c = np.zeros((h, w, 3), np.float32); s.a = np.zeros((h, w), np.float32); s.n = np.zeros((h, w, 3), np.float32); s.n[..., 2] = 1
    def carimba(s, f, x, y, comp, ang, luz=1., giro=0., inc=0., tom=(1, 1, 1), sombra=.4, origem=0.):
        if comp < 6: return
        c, a, n = f; H, W = a.shape; e = comp / W; ca, sa = math.cos(ang), math.sin(ang); lx = e * math.cos(inc); ly = e * max(.16, abs(math.cos(giro)))
        A = np.array([[ca * lx, -sa * ly], [sa * lx, ca * ly]]); p0 = np.array([origem * W, H / 2]); cant = np.array([[0, 0], [W, 0], [0, H], [W, H]]) - p0; q = cant @ A.T + [x, y]
        x0, y0 = np.floor(q.min(0)).astype(int) - 14; x1, y1 = np.ceil(q.max(0)).astype(int) + 14; x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(s.w, x1), min(s.h, y1)
        if x1 - x0 < 2 or y1 - y0 < 2: return
        M = np.hstack([A, (np.array([x - x0, y - y0]) - A @ p0)[:, None]]); T = (x1 - x0, y1 - y0); w = lambda im: cv2.warpAffine(im, M, T, flags=cv2.INTER_AREA if e < .5 else cv2.INTER_LINEAR)
        if e < .5: k = max(1, int(.45 / e)) | 1; c, a, n = [cv2.blur(i, (k, k)) for i in (c, a, n)]
        ca_, aa, nn = w(c), w(a), w(n); S = np.s_[y0:y1, x0:x1]
        if sombra: q_ = np.float32([[1, 0, 5], [0, 1, 7]]); sm = cv2.GaussianBlur(cv2.warpAffine(aa, q_, T), (0, 0), 5) * sombra; s.c[S] *= (1 - sm)[..., None]
        sg, cg = math.sin(giro), math.cos(giro); si, ci = math.sin(inc), math.cos(inc)
        nx, ny, nz = nn[..., 0], nn[..., 1], nn[..., 2]; ny, nz = ny * cg - nz * sg, ny * sg + nz * cg; nx, nz = nx * ci + nz * si, -nx * si + nz * ci; nz = np.abs(nz) + .05
        N = np.dstack([nx * ca - ny * sa, nx * sa + ny * ca, nz]); m = aa[..., None]
        s.c[S] = s.c[S] * (1 - m) + ca_ * luz * np.array(tom, np.float32) * m; s.n[S] = s.n[S] * (1 - m) + N * m; s.a[S] = np.maximum(s.a[S], aa)
    def galho(s, pts, g0, g1, cor):
        k = len(pts) - 1
        for i in range(k):
            g = g0 + (g1 - g0) * i / k; tmp = np.zeros((s.h, s.w), np.uint8); cv2.line(tmp, tuple(int(v * 16) for v in pts[i]), tuple(int(v * 16) for v in pts[i + 1]), 255, max(1, int(round(g))), cv2.LINE_AA, 4)
            m = tmp.astype(np.float32) / 255; s.c = s.c * (1 - m[..., None]) + np.array(cor, np.float32) * (.8 + .4 * i / k) * m[..., None]; s.a = np.maximum(s.a, m)
    def salva(s, nome, q=90):
        c, a = s.c.copy(), s.a; m = a[..., None]; cor = c * (a > .5)[..., None]; pes = (a > .5).astype(np.float32); ac, ap = cor, pes; pronto = pes[..., None].copy(); fim = cor.copy()
        for k in (3, 7, 15, 41, 101, 301): # cor da folha vaza pra baixo do transparente
            b = cv2.blur(cor, (k, k)); p = cv2.blur(pes, (k, k))[..., None]; ok = (p > 1e-3) & (pronto < .5); fim = np.where(ok, b / np.maximum(p, 1e-4), fim); pronto = np.where(ok, 1, pronto)
        im = np.dstack([np.clip(fim, 0, 255), np.clip(a * 255, 0, 255)]).astype(np.uint8); Image.fromarray(im, 'RGBA').save(OUT + nome + '.webp', quality=q, alpha_quality=95, method=6, exact=True)
        n = s.n / np.maximum(np.linalg.norm(s.n, axis=2, keepdims=True), 1e-4); n[a < .3] = [0, 0, 1]; n = n * [1, -1, 1]; Image.fromarray(((n * .5 + .5) * 255).astype(np.uint8)).save(OUT + nome + '_n.webp', quality=84, method=6)

elip = lambda r, p=.85: (lambda t: r * np.clip(np.sin(np.pi * t ** p), 0, 1) ** .8)
def curva(x, y, a, comp, torce, n=10):
    p = [(x, y)]
    for i in range(n): a += torce / n; x += math.cos(a) * comp / n; y += math.sin(a) * comp / n; p.append((x, y))
    return p, a
VERDES = [(74, 112, 38), (88, 124, 42), (62, 98, 40), (104, 134, 48), (80, 106, 46)]; NERV = (150, 176, 92)

def ramo(nome, F, S=1024, ngal=9, nf=9, tam=(.115, .16), comp=.40, seed=3, esc=None):
    """galho saindo de baixo, no meio, com raminhos alternados e folhas alternadas"""
    r = np.random.RandomState(seed); T = Tela(S); espinha, _ = curva(S * .5, S - 2, -math.pi / 2 + .06, S * .74, -.2, 14); folhas = []; galhos = [(espinha, 11, 4)]
    for i in range(ngal):
        k = 2 + int(i / ngal * 11.5); x, y = espinha[k]; lado = 1 if i % 2 else -1; a = -math.pi / 2 + lado * r.uniform(.6, 1.15) * (1 - .35 * i / ngal); L = S * comp * r.uniform(.75, 1.05) * (1.08 - .42 * i / ngal)
        p, _ = curva(x, y, a, L, -lado * r.uniform(0, .5)); galhos.append((p, 5, 2))
        for j in range(nf):
            f = (j + .7) / nf; q = p[min(10, int(f * 10))]; l2 = 1 if j % 2 else -1; q2 = p[max(0, min(10, int(f * 10)) - 1)]; d = math.atan2(q[1] - q2[1], q[0] - q2[0]); folhas.append((q[0], q[1], d + l2 * r.uniform(.5, 1.05), r.random_sample()))
        folhas.append((*p[-1], d + r.uniform(-.2, .2), 1.))
    for k in range(4, 15, 1): x, y = espinha[k]; folhas.append((x, y, -math.pi / 2 + (1 if k % 2 else -1) * r.uniform(.4, .9), r.random_sample()))
    folhas.append((*espinha[-1], -math.pi / 2 - .1, 1.)); folhas.sort(key=lambda f: f[3])
    for g in galhos: T.galho(g[0], g[1], g[2], (92, 74, 50))
    for x, y, a, z in folhas:
        f = F[r.randint(len(F))]; T.carimba(f, x, y, S * r.uniform(*tam), a, .58 + .5 * z, r.uniform(-1.05, 1.05), r.uniform(-.6, .6), (r.uniform(.9, 1.14), r.uniform(.94, 1.05), r.uniform(.8, 1.1)))
    T.salva(nome); return T

FL = [folha(300, 150, elip(.92), c, NERV, 9, .55, i) for i, c in enumerate(VERDES)]
ramo('ramo_a', FL, seed=3)
FM = [folha(300, 110, elip(.92, .9), c, NERV, 12, .6, 20 + i) for i, c in enumerate([(96, 132, 44), (112, 146, 52), (84, 118, 40), (126, 150, 60)])]
ramo('ramo_b', FM, seed=8, ngal=8, nf=8, tam=(.12, .17))

# folha composta, miudinha (angico, canafístula)
FP = [folha(120, 44, elip(.9, .95), c, NERV, 6, .5, 40 + i) for i, c in enumerate([(98, 130, 48), (82, 116, 44), (116, 144, 56)])]
def composta():
    r = np.random.RandomState(5); S = 1024; T = Tela(S); esp, _ = curva(S * .5, S - 2, -math.pi / 2, S * .6, .15, 12); T.galho(esp, 11, 4, (96, 78, 54)); pen = []
    for i in range(15): k = 2 + int(i * 10 / 15); lado = 1 if i % 2 else -1; pen.append((*esp[k], -math.pi / 2 + lado * r.uniform(.45, 1.35), S * r.uniform(.34, .46), -lado * r.uniform(-.5, .3), r.random_sample()))
    pen += [(*esp[-1], -math.pi / 2 + q, S * .38, q * .4, 1.) for q in (-.55, 0, .5)]
    for x, y, a, L, tr, z in sorted(pen, key=lambda q: q[5]):
        p, _ = curva(x, y, a, L, tr, 26); T.galho(p, 3, 1, (120, 130, 60)); g = r.uniform(-.7, .7)
        for j in range(3, 27):
            q, q2 = p[j], p[j - 1]; d = math.atan2(q[1] - q2[1], q[0] - q2[0]); t = j / 26
            for l in (-1, 1): T.carimba(FP[r.randint(3)], q[0], q[1], S * .062 * (1.1 - .5 * t ** 3) * (.5 + min(1, t * 3) * .5), d + l * r.uniform(1.0, 1.25), .62 + .46 * z + r.uniform(-.06, .06), g + r.uniform(-.3, .3), 0, (r.uniform(.92, 1.1), 1, .95), .22)
    T.salva('ramo_c')
composta()

# embaúba: folha grande em dedos, vista de cima
def embauba():
    S = 768; T = Tela(S); r = np.random.RandomState(2)
    larg = lambda t: .95 * np.clip(np.sin(np.pi * t ** 1.55), 0, 1) ** .75 * (t < .999)
    for i, k in enumerate([8, 0, 7, 1, 6, 2, 5, 3, 4]):
        a = math.pi / 2 + (k - 4) * .66; f = folha(420, 150, larg, (70 + 10 * (i % 3), 108 + 8 * (i % 3), 44), (168, 186, 112), 15, .5, 60 + i, mancha=.1); T.carimba(f, S / 2, S * .47, S * (.46 - .018 * abs(k - 4)), -a, .84 + .04 * i, r.uniform(-.3, .3), r.uniform(-.1, .35), (1, 1, 1), .35)
    cv2.circle(T.c, (S // 2, int(S * .47)), 9, (170, 180, 110), -1, cv2.LINE_AA); T.salva('embauba')
embauba()

# guaimbê: coração recortado fundo
def guaimbe():
    W, H = 760, 700; S = 768; T = Tela(S); y, x = np.mgrid[0:S, 0:S].astype(np.float32); cx, by = S / 2, S * .66; dx, dy = (x - cx) / (S * .47), (by - y) / (S * .64); th = np.arctan2(dx, dy); rr = np.hypot(dx, dy)
    borda = (.98 - .10 * np.abs(th) ** 1.2 + .10 * (np.abs(th) > 2)) * (1 - .0 * th); n = 7.; fase = np.abs(th) * n / 2.6; d = np.abs(fase - np.round(fase)) * 2 # 0 no meio do dedo
    fundo = .36 + .22 * np.cos(th * .5); lob = alisa(1., .55, d) ; raio = fundo + (borda - fundo) * np.where(np.abs(th) < .22, 1, lob ** .55); raio *= alisa(2.75, 2.45, np.abs(th)); a = alisa(raio + .006, raio - .006, rr)
    nerv = np.exp(-((d * rr * .5) / .008) ** 2) * (rr > .04) * alisa(.98, .7, rr / np.maximum(raio, .01)); alto = .6 * (1 - d) * np.minimum(1, rr * 2) + .05 * np.sin(rr * 90 + d * 6) - .4 * nerv; n1 = ruido(S, S, 30, 7)
    c = np.array([58, 104, 40], np.float32) * (.8 + .35 * (1 - d) + .3 * (n1 - .5))[..., None]; c = c * (1 - .7 * nerv[..., None]) + np.array([170, 190, 110]) * .7 * nerv[..., None]; k = 26
    gx = cv2.Sobel(alto.astype(np.float32), cv2.CV_32F, 1, 0) / 8 * k; gy = cv2.Sobel(alto.astype(np.float32), cv2.CV_32F, 0, 1) / 8 * k; N = np.dstack([-gx, -gy, np.ones_like(gx)]); N /= np.linalg.norm(N, axis=2, keepdims=True)
    T.c, T.a, T.n = np.clip(c, 0, 255).astype(np.float32), a.astype(np.float32), N.astype(np.float32); T.galho([(cx, S - 1), (cx, by)], 13, 10, (110, 130, 60)); T.salva('guaimbe')
guaimbe()

# fronde de jerivá: folíolo fino, caindo em vários planos
def jeriva():
    W, H = 512, 1024; T = Tela(W, H); r = np.random.RandomState(4); FF = [folha(260, 26, elip(.9, .75), c, NERV, 3, .2, 80 + i) for i, c in enumerate([(86, 116, 46), (70, 100, 42), (104, 128, 56), (124, 134, 66)])]
    esp = [(W / 2 + 6 * math.sin(i * .16), H - 2 - i * (H - 40) / 40) for i in range(41)]; it = []
    for i in range(150): t = .06 + .94 * i / 150; it.append((t, 1 if i % 2 else -1, r.random_sample()))
    T.galho(esp, 12, 3, (134, 140, 72))
    for t, l, z in sorted(it, key=lambda q: q[2]):
        k = t * 40; j = min(39, int(k)); x = esp[j][0]; y = esp[j][1] + (esp[j + 1][1] - esp[j][1]) * (k - j); L = W * .50 * (math.sin(math.pi * min(1, .16 + t * .86)) ** .55) * r.uniform(.8, 1.05); a = -math.pi / 2 + l * (1.32 - .75 * t ** 2 + r.uniform(-.28, .28)); T.carimba(FF[r.randint(4)], x, y, L, a, .6 + .5 * z, r.uniform(-1.1, 1.1), r.uniform(-.3, .3), (r.uniform(.9, 1.12), 1, .95), .3)
    T.salva('jeriva')
jeriva()

# grimpa de araucária: galho cheio de folha dura e pontuda
def grimpa():
    S = 512; T = Tela(S); r = np.random.RandomState(6); FF = [folha(120, 26, elip(.92, .7), c, (120, 150, 90), 2, .2, 90 + i) for i, c in enumerate([(48, 82, 44), (58, 94, 48), (40, 70, 40)])]
    for g in range(9):
        a = -math.pi / 2 + (g - 4) * .33; p, _ = curva(S / 2, S * .96, a, S * (.86 - .05 * abs(g - 4)), (g - 4) * -.05, 34); T.galho(p, 7, 3, (80, 72, 48)); 
        for j in r.permutation(np.repeat(np.arange(4, 35), 3)): q, q2 = p[j], p[j - 1]; d = math.atan2(q[1] - q2[1], q[0] - q2[0]); T.carimba(FF[r.randint(3)], q[0], q[1], S * .085, d + r.uniform(-1.05, 1.05), r.uniform(.6, 1.12), r.uniform(-.6, .6), 0, (1, 1, 1), .22)
    T.salva('grimpa')
grimpa()

# ipê: bola de flor em corneta, galho pelado
def ipe():
    S = 1024; T = Tela(S); r = np.random.RandomState(9); E = 160; y, x = np.mgrid[0:E, 0:E].astype(np.float32); u, v = (x - E / 2) / (E / 2), (y - E / 2) / (E / 2); rr, th = np.hypot(u, v), np.arctan2(v, u)
    fs = []
    for i in range(4):
        b = .80 + .14 * np.cos(th * 5 + i) + .03 * np.sin(th * 23 + i); a = alisa(b + .03, b - .03, rr); s = rr / b; c = np.array([246, 190, 28], np.float32) * (.80 + .28 * s + .08 * np.cos(th * 5 + i))[..., None]; g = np.exp(-(rr / .2) ** 2)[..., None]; c = c * (1 - g * .75) + np.array([150, 70, 10]) * g * .75; risco = (.10 * np.cos(th * 35) * alisa(.7, .2, s))[..., None]; c *= 1 - risco
        alto = (.7 * s ** 1.5 + .07 * np.cos(th * 15) * s).astype(np.float32); gx = cv2.Sobel(alto, cv2.CV_32F, 1, 0) / 8 * 34; gy = cv2.Sobel(alto, cv2.CV_32F, 0, 1) / 8 * 34; N = np.dstack([-gx, -gy, np.ones_like(gx)]); N /= np.linalg.norm(N, axis=2, keepdims=True); fs.append((np.clip(c, 0, 255), a.astype(np.float32), N))
    esp, _ = curva(S * .5, S - 2, -math.pi / 2, S * .66, .1, 12); T.galho(esp, 12, 5, (104, 84, 62)); pts = [esp[-1]]
    for i in range(9): k = 3 + i; lado = 1 if i % 2 else -1; p, _ = curva(*esp[min(12, k)], -math.pi / 2 + lado * r.uniform(.5, 1.1), S * r.uniform(.2, .36) , -lado * .4); T.galho(p, 6, 3, (104, 84, 62)); pts.append(p[-1]); pts.append(p[6])
    fl = [(px + r.normal(0, S * .045), py + r.normal(0, S * .042), r.random_sample()) for px, py in pts for _ in range(17)]
    for x_, y_, z in sorted(fl, key=lambda q: q[2]): T.carimba(fs[r.randint(4)], x_, y_, S * r.uniform(.062, .085), r.uniform(0, 6.28), .60 + .46 * z, r.uniform(-.9, .9), r.uniform(-.7, .7), (1, r.uniform(.92, 1.06), 1), .3, .5)
    T.salva('ramo_ipe')
ipe()

# capim: lâmina por lâmina, com pendão
def capim():
    W, H = 1024, 512; T = Tela(W, H); r = np.random.RandomState(12); cores = [(118, 134, 52), (142, 146, 62), (98, 120, 46), (168, 156, 84), (188, 168, 104), (108, 126, 50)]; FF = [folha(400, 22, lambda t: .92 * (1 - t) ** .55 * np.minimum(1, t * 20 + .5), c, (190, 190, 120), 1, .1, 120 + i, mancha=.18) for i, c in enumerate(cores)]
    for i in range(230):
        z = i / 230; x = W * (.5 + (r.random_sample() - .5) * .86); h = H * r.uniform(.42, .98) * (1 - .4 * abs(x / W - .5)); a = -math.pi / 2 + (x / W - .5) * .9 + r.normal(0, .2); tr = (1 if a > -math.pi / 2 else -1) * r.uniform(.2, 1.25); n = 9; p, _ = curva(x, H - 1, a, h, tr, n); c = np.array(cores[r.randint(6)], np.float32); g = r.uniform(3.2, 6.5)
        lum = .5 + .55 * z
        poli_e, poli_d = [], []
        for k, (px, py) in enumerate(p): b = p[min(n, k + 1)]; q = p[max(0, k - 1)]; d = math.atan2(b[1] - q[1], b[0] - q[0]); w = g * (1 - (k / n) ** 1.7) + .5; poli_e.append((px - math.sin(d) * w, py + math.cos(d) * w)); poli_d.append((px + math.sin(d) * w, py - math.cos(d) * w))
        for lado, k_ in ((poli_e, .82), (poli_d, 1.12)):
            m = np.zeros((H, W), np.uint8); pol = np.array(lado + p[::-1]) * 16; cv2.fillPoly(m, [pol.astype(np.int32)], 255, cv2.LINE_AA, 4); m = m.astype(np.float32) / 255; gr = (.55 + .6 * (1 - np.mgrid[0:H, 0:W][0] / H)); T.c = T.c * (1 - m[..., None]) + c * lum * k_ * gr[..., None] * m[..., None]; T.a = np.maximum(T.a, m); nx = -.55 if k_ < 1 else .55; T.n = T.n * (1 - m[..., None]) + np.array([nx, -.2, .8], np.float32) * m[..., None]
        if i % 46 == 5:
            T.galho(p, 2, 1, (176, 160, 100))
            for k in range(70): t = .68 + .32 * r.random_sample(); j = min(n - 1, int(t * n)); f = t * n - j; q = (p[j][0] * (1 - f) + p[j + 1][0] * f, p[j][1] * (1 - f) + p[j + 1][1] * f); T.carimba(FP[0], q[0], q[1], 15, r.uniform(0, 6.28), 1.0, 0, 0, (1.35, 1.0, 1.5), 0)
    T.salva('capim2')
capim()
