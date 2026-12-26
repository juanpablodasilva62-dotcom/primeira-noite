#!/usr/bin/env python3
"""Veste um corpo novo do Meshy no esqueleto que o jogo já usa, pra todo mascarado andar, correr e lutar com os mesmos movimentos.

O corpo da Vigília (arte/cacador-vigilia-andando.glb) tem 78 ossos e seis movimentos; o do Meshy vem com outro esqueleto, de braço
aberto. Aqui cada osso do Meshy é levado pro lugar e pra direção do osso antigo, e a pele vai junto. O osso antigo muda de
comprimento (ombro largo continua largo) e guarda a rotação, então os movimentos servem sem tocar neles. Perna fica do
tamanho da antiga, senão o pé patina. O que é duro (cesto, pote) gruda num osso só; o que pende (avental, pavio) segue as coxas.

Uso:  MESHOPT=/caminho/node_modules/meshoptimizer/index.js python3 ferramentas/vestir_esqueleto.py trancado|breu|acendedor pintado.glb modelos/trancado.glb [triângulos=12000] [lado da imagem=1024]
Antes: pintar_mascarado.py. Precisa de numpy, Pillow e do node com o meshoptimizer (o mesmo do simplificar.mjs).
"""
import io, json, struct, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
AQUI = Path(__file__).resolve().parent; sys.path.insert(0, str(AQUI))
from preparar_objeto import dados, le

VELHO = AQUI.parent / 'arte/cacador-vigilia-andando.glb'; S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
MEIO = {'Hips': 'Pelvis', 'Spine02': 'Waist', 'Spine01': 'Spine01', 'Spine': 'Spine02', 'neck': 'NeckTwist01', 'Head': 'Head'}
LADO = {'Shoulder': 'Clavicle', 'Arm': 'Upperarm', 'ForeArm': 'Forearm', 'Hand': 'Hand', 'UpLeg': 'Thigh', 'Leg': 'Calf', 'Foot': 'Foot', 'ToeBase': 'ToeBase', **{f'Hand{a}{i}': f'{b}{i}' for a, b in (('Thumb', 'Thumb'), ('Index', 'Index'), ('Middle', 'Mid'), ('Ring', 'Ring'), ('Pinky', 'Pinky')) for i in (1, 2, 3)}}
MAPA = {**MEIO, **{f'{e}{a}': f'{e[0]}_{b}' for e in ('Left', 'Right') for a, b in LADO.items()}}
un = lambda v: v / max(1e-12, np.linalg.norm(v))


def gira(a, b):                               # a menor rotação que leva a direção a pra direção b
    a, b = un(a), un(b); v, c = np.cross(a, b), a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)


def eixo(a, g): a = un(a); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + np.sin(g) * K + (1 - np.cos(g)) * K @ K


def ossos(g, b):
    s = g['skins'][0]; N = g['nodes']; B = np.linalg.inv(dados(g, b, s['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float)); pai = {c: i for i, q in enumerate(N) for c in q.get('children', [])}
    return [N[j]['name'] for j in s['joints']], {N[j]['name']: B[k] for k, j in enumerate(s['joints'])}, {N[j]['name']: N[pai[j]]['name'] for j in s['joints'] if j in pai}


def cor_dos_pontos(g, b, U):
    im = g['images'][g['textures'][g['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; v = g['bufferViews'][im['bufferView']]; C = Image.open(io.BytesIO(b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])).convert('RGB')
    A = np.asarray(C); L = A.shape[0]; return C, A[(U[:, 1] * L).astype(int).clip(0, L - 1), (U[:, 0] * L).astype(int).clip(0, L - 1)].astype(float)


# ---------- o que é duro e o que pende em cada roupa (medida do arquivo do Meshy, de frente pro +z) ----------
def duro(W, k, onde, peso=1.):                # a peça segue um osso só
    m = np.asarray(onde, float) * peso; W *= (1 - m)[:, None]; W[:, k] += m


def pende(W, i, P, onde, alto, baixo, forca, meio=.12):   # pano solto: preso na bacia, a barra vai com a coxa de cada lado
    x, y = P[:, 0], P[:, 1]; t = S(alto, baixo, y) * forca; e = S(-meio, meio, x); m = np.asarray(onde, float); W *= (1 - m)[:, None]
    W[:, i['Pelvis']] += m * (1 - t); W[:, i['L_Thigh']] += m * t * e; W[:, i['R_Thigh']] += m * t * (1 - e)


def trancado(W, i, P, C):
    x, y, z = P.T; braco = W[:, [i[a + b] for a in ('L_', 'R_') for b in ('Upperarm', 'Forearm', 'Hand')]].sum(1); calca = (C[:, 0] > C[:, 1] * 1.9) & (y < .97)
    duro(W, i['Spine01'], (1 - S(1.27, 1.34, y)) * S(.868, .872, y) * ~calca * (1 - S(.1, .5, braco)))      # o cesto não dobra


def breu(W, i, P, C):
    x, y, z = P.T; duro(W, i['Spine02'], (z < -.058) & (y > 1.075) & (abs(x) < .275))
    frente = (z > .098) & (y > .6) & (abs(x) < .21) & (y < 1.05); pende(W, i, P, frente, .96, .74, .92)
    duro(W, i['Spine01'], ((z > .1) & (abs(x) < .2)) * (1 - S(1.33, 1.42, y)) * S(1.0, 1.1, y))              # barro seco também não dobra


def acendedor(W, i, P, C):
    x, y, z = P.T; braco = W[:, [i[a + b] for a in ('L_', 'R_') for b in ('Upperarm', 'Forearm', 'Hand')]].sum(1); calca = (C[:, 2] > C[:, 0]) & (y < 1.0)
    solto = ((y > .49) & ~calca & (braco < .2)) * S(1.3, 1.0, y); pende(W, i, P, solto, 1.02, .66, np.where(z > 0, .9, .6))


ROUPA = {'trancado': trancado, 'breu': breu, 'acendedor': acendedor}


def main():
    if len(sys.argv) < 4 or sys.argv[1] not in ROUPA: sys.exit(__doc__)
    tipo, entra, sai = sys.argv[1:4]; tri = int(sys.argv[4]) if len(sys.argv) > 4 else 12000; lado = int(sys.argv[5]) if len(sys.argv) > 5 else 1024
    gv, bv = le(VELHO); nv, Bv, pv = ossos(gv, bv); gn, bn = le(entra); nn, Bn, pn = ossos(gn, bn); Jv = {k: m[:3, 3] for k, m in Bv.items()}; Jn = {k: m[:3, 3] for k, m in Bn.items()}
    p = gn['meshes'][0]['primitives'][0]; at = p['attributes']; ler = lambda i: dados(gn, bn, i).astype(float); P, N, U, W0, J0, I = ler(at['POSITION']), ler(at['NORMAL']), ler(at['TEXCOORD_0']), ler(at['WEIGHTS_0']), dados(gn, bn, at['JOINTS_0']).astype(int), dados(gn, bn, p['indices']).astype(np.uint32).ravel()
    imagem, C = cor_dos_pontos(gn, bn, U)
    # do tamanho e da frente do Meshy pro tamanho e pra frente do corpo antigo (que olha pro +x)
    Rg = np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0.]]); coxa = (Jn['LeftUpLeg'] + Jn['RightUpLeg']) / 2; s = (Jv['L_Thigh'][1] + Jv['R_Thigh'][1]) / 2 / coxa[1]; cv = (Jv['L_Thigh'] + Jv['R_Thigh']) / 2
    lev = lambda q: s * Rg @ q + np.array([cv[0] - s * coxa[2], 0, cv[2]]); d = lambda a, b: s * Rg @ (Jn[b] - Jn[a]); dv = lambda a, b: Jv[b] - Jv[a]
    R = {k: np.eye(3) for k in nn}; K = {k: np.eye(3) for k in nn}; Jt = {MAPA[k]: lev(Jn[k]) for k in MEIO if k != 'Hips'}; Jt['Pelvis'] = Jv['Pelvis']; ang = {}
    for e in ('Left', 'Right'):
        E = e[0] + '_'; Jt[E + 'Clavicle'] = lev(Jn[e + 'Shoulder']); Jt[E + 'Upperarm'] = lev(Jn[e + 'Arm'])
        R[e + 'Arm'] = gira(d(e + 'Arm', e + 'ForeArm'), dv(E + 'Upperarm', E + 'Forearm')); Jt[E + 'Forearm'] = Jt[E + 'Upperarm'] + R[e + 'Arm'] @ d(e + 'Arm', e + 'ForeArm')
        q = R[e + 'Arm'] @ d(e + 'ForeArm', e + 'Hand'); R[e + 'ForeArm'] = gira(q, dv(E + 'Forearm', E + 'Hand')) @ R[e + 'Arm']; Jt[E + 'Hand'] = Jt[E + 'Forearm'] + R[e + 'ForeArm'] @ d(e + 'ForeArm', e + 'Hand')
        q = R[e + 'ForeArm'] @ d(e + 'Hand', e + 'HandMiddle1'); m = dv(E + 'Hand', E + 'Mid1'); H = gira(q, m) @ R[e + 'ForeArm']; a = un(m); no = H @ d(e + 'HandPinky1', e + 'HandIndex1'); ve = dv(E + 'Pinky1', E + 'Index1'); no, ve = no - a * (no @ a), ve - a * (ve @ a)
        g = np.arctan2(np.cross(no, ve) @ a, no @ ve); R[e + 'Hand'] = eixo(a, g) @ H; R[e + 'ForeArm'] = eixo(dv(E + 'Forearm', E + 'Hand'), g * .5) @ R[e + 'ForeArm']; ang[e] = round(np.degrees(g))
        for dedo, dv_ in (('Thumb', 'Thumb'), ('Index', 'Index'), ('Middle', 'Mid'), ('Ring', 'Ring'), ('Pinky', 'Pinky')):
            n = [f'{e}Hand{dedo}{i}' for i in (1, 2, 3)]; o = [f'{E}{dv_}{i}' for i in (1, 2, 3)]; Jt[o[0]] = Jt[E + 'Hand'] + R[e + 'Hand'] @ d(e + 'Hand', n[0])
            for i in (0, 1): R[n[i]] = gira((R[n[i - 1]] if i else R[e + 'Hand']) @ d(n[i], n[i + 1]), dv(o[i], o[i + 1])) @ (R[n[i - 1]] if i else R[e + 'Hand']); Jt[o[i + 1]] = Jt[o[i]] + R[n[i]] @ d(n[i], n[i + 1])
            R[n[2]] = R[n[1]] @ R[n[0]].T @ R[n[1]]          # a última junta dobra mais um tanto igual
        # perna: comprimento da antiga, lugar do quadril da nova
        q = Jt[E + 'Thigh'] = np.array([lev(Jn[e + 'UpLeg'])[0], Jv[E + 'Thigh'][1], lev(Jn[e + 'UpLeg'])[2]]); dz = lev(Jn[e + 'Foot'])[2] - q[2] - dv(E + 'Thigh', E + 'Foot')[2]
        for a, b, A, B in ((e + 'UpLeg', e + 'Leg', E + 'Thigh', E + 'Calf'), (e + 'Leg', e + 'Foot', E + 'Calf', E + 'Foot')):
            alvo = dv(A, B); R[a] = gira(d(a, b), alvo); u = un(d(a, b)); K[a] = np.eye(3) + (np.linalg.norm(alvo) / np.linalg.norm(d(a, b)) - 1) * np.outer(u, u); Jt[B] = Jt[A] + alvo
        R[e + 'Foot'] = R[e + 'ToeBase'] = gira(d(e + 'Foot', e + 'ToeBase'), dv(E + 'Foot', E + 'ToeBase')); Jt[E + 'ToeBase'] = Jt[E + 'Foot'] + R[e + 'Foot'] @ d(e + 'Foot', e + 'ToeBase')
    Jt['Head'] = lev(Jn['Head']); Jt['NeckTwist02'] = (Jt['NeckTwist01'] + Jt['Head']) / 2
    for k in nv:                              # o resto (torção, olho, raiz) acompanha o pai
        if k not in Jt: Jt[k] = Jv[k] if k in ('BoneRoot', 'Hip') else Jt[pv[k]] + Jv[k] - Jv[pv[k]]
    # a pele vai com os ossos do Meshy…
    Q, M = np.zeros_like(P), np.zeros_like(P)
    for c in range(4):
        for k in np.unique(J0[:, c]):
            o = J0[:, c] == k; n = nn[k]; T = R[n] @ K[n] @ (s * Rg); w = W0[o, c][:, None]; Q[o] += w * ((P[o] - Jn[n]) @ T.T + Jt[MAPA[n]] if n != 'Hips' else (P[o] @ (s * Rg).T + lev(np.zeros(3)))); M[o] += w * (N[o] @ (R[n] @ np.linalg.inv(K[n]) @ Rg).T)
    Q /= np.maximum(1e-9, W0.sum(1))[:, None]; M /= np.maximum(1e-9, np.linalg.norm(M, axis=1))[:, None]
    # …e passa a obedecer os antigos
    i = {k: j for j, k in enumerate(nv)}; W = np.zeros((len(P), len(nv))); np.add.at(W, (np.repeat(np.arange(len(P)), 4), np.array([i[MAPA[k]] for k in nn])[J0].ravel()), W0.ravel()); ROUPA[tipo](W, i, P, C); W = np.clip(W, 0, None)
    o = np.argsort(-W, axis=1)[:, :4]; w = np.take_along_axis(W, o, 1); w /= w.sum(1)[:, None]; w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1); o = np.where(w8 > 0, o, 0)

    class Saida:
        def __init__(self): self.b, self.v, self.a = bytearray(), [], []
        def ver(self, d, alvo=None, passo=None):
            while len(self.b) % 4: self.b.append(0)
            self.v.append({'buffer': 0, 'byteOffset': len(self.b), 'byteLength': len(d), **({'target': alvo} if alvo else {}), **({'byteStride': passo} if passo else {})}); self.b += d; return len(self.v) - 1
        def guarda(self, m, tipo, comp, alvo=34962, passo=None, norm=False, lim=False):
            self.a.append({'bufferView': self.ver(m.tobytes(), alvo, passo), 'componentType': comp, 'count': len(m), 'type': tipo, **({'normalized': True} if norm else {}), **({'min': m.min(0).tolist(), 'max': m.max(0).tolist()} if lim else {})}); return len(self.a) - 1
        def grava(self, arq, g):
            while len(self.b) % 4: self.b.append(0)
            g.update(asset={'version': '2.0', 'generator': 'vestir_esqueleto.py'}, buffers=[{'byteLength': len(self.b)}], bufferViews=self.v, accessors=self.a); js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
            Path(arq).write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(self.b)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(self.b), b'BIN\x00') + bytes(self.b))

    with tempfile.TemporaryDirectory() as tmp:
        t = Saida(); t.grava(f'{tmp}/a.glb', {'meshes': [{'primitives': [{'attributes': {'POSITION': t.guarda(Q.astype('<f4'), 'VEC3', 5126, lim=True), 'NORMAL': t.guarda(M.astype('<f4'), 'VEC3', 5126), 'TEXCOORD_0': t.guarda(U.astype('<f4'), 'VEC2', 5126), 'JOINTS_0': t.guarda(o.astype('u1'), 'VEC4', 5121), 'WEIGHTS_0': t.guarda(w8.astype('u1'), 'VEC4', 5121, norm=True)}, 'indices': t.guarda(I.astype('<u4'), 'SCALAR', 5125, 34963)}]}]})
        print(subprocess.run(['node', str(AQUI / 'simplificar.mjs'), f'{tmp}/a.glb', f'{tmp}/b.glb', str(tri)], check=True, capture_output=True, text=True).stdout.strip()); g, b = le(f'{tmp}/b.glb'); b = bytes(b)
    q = g['meshes'][0]['primitives'][0]; a = q['attributes']; P2, N2, U2, J2, W2 = [dados(g, b, a[k]) for k in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0')]; I2 = dados(g, b, q['indices']).ravel()
    f = Saida(); n4 = np.zeros((len(N2), 4), 'i1'); n4[:, :3] = np.round(N2 * 127); uv = np.round(np.clip(U2, 0, 1) * 65535).astype('<u2')
    prim = {'attributes': {'POSITION': f.guarda(P2.astype('<f4'), 'VEC3', 5126, lim=True), 'NORMAL': f.guarda(n4, 'VEC3', 5120, passo=4, norm=True), 'TEXCOORD_0': f.guarda(uv, 'VEC2', 5123, norm=True), 'JOINTS_0': f.guarda(J2.astype('u1'), 'VEC4', 5121), 'WEIGHTS_0': f.guarda(W2.astype('u1'), 'VEC4', 5121, norm=True)}, 'indices': f.guarda(I2.astype('<u2') if len(P2) < 65536 else I2.astype('<u4'), 'SCALAR', 5123 if len(P2) < 65536 else 5125, 34963), 'material': 0}
    inv = np.stack([np.linalg.inv(np.block([[Bv[k][:3, :3], Jt[k][:, None]], [np.zeros((1, 3)), np.ones((1, 1))]])) for k in nv]).transpose(0, 2, 1).astype('<f4'); ibm = f.guarda(inv.reshape(-1, 16), 'MAT4', 5126, None)
    nos = json.loads(json.dumps(gv['nodes'])); idx = {gv['nodes'][j]['name']: j for j in gv['skins'][0]['joints']}
    for k in nv:                              # o osso muda de comprimento e guarda a rotação
        if k in ('BoneRoot', 'Hip'): continue
        nos[idx[k]]['translation'] = [round(float(v), 6) for v in Bv[pv[k]][:3, :3].T @ (Jt[k] - Jt[pv[k]])]
    for q_ in nos:
        if 'mesh' in q_: q_['name'] = tipo
    jpg = io.BytesIO(); imagem.resize((lado, lado), Image.LANCZOS).save(jpg, 'JPEG', quality=86, optimize=True, progressive=False)
    f.grava(sai, {'scene': 0, 'scenes': gv['scenes'], 'nodes': nos, 'meshes': [{'name': tipo, 'primitives': [prim]}], 'skins': [{**{k: v for k, v in gv['skins'][0].items() if k != 'inverseBindMatrices'}, 'inverseBindMatrices': ibm}], 'materials': [{'name': tipo, 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .9}}], 'textures': [{'source': 0, 'sampler': 0}], 'samplers': [{'magFilter': 9729, 'minFilter': 9987}], 'images': [{'mimeType': 'image/jpeg', 'bufferView': f.ver(jpg.getvalue())}]})
    print(sai, Path(sai).stat().st_size, 'bytes, escala', round(s, 4), 'giro da mão', ang, 'altura', np.round(Q[:, 1].min(), 4), 'a', np.round(Q[:, 1].max(), 4), 'ombro', np.round(abs(Jt['L_Upperarm'][2] - Jv['L_Upperarm'][2]), 4))


if __name__ == '__main__': main()
