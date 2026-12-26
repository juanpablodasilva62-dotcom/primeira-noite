#!/usr/bin/env python3
"""Prepara a pintura da mão que veio do Meshy pra virar arte/mao_cor.jpg.

A mão do jogo é o modelo livre da WebXR (arte/mao.js). O Meshy pintou em cima do mapa de pintura que ela já tinha
(mesmos vértices, mesmo UV), então do arquivo dele só interessa a imagem de cor. O que este script faz com ela:
  1. acha as ilhas do mapa (dorso, palma, tampa do pulso) pelos triângulos do próprio modelo;
  2. escurece a ilha da palma: o Meshy pintou a palma rosa-clara, e em primeira pessoa é o lado da palma que aparece,
     então a mão parecia de outra pessoa. A palma fica só um pouco mais clara que o dorso, com as dobras no lugar;
  3. reduz e grava em JPEG.

uso: python3 ferramentas/pintar_mao.py cor_do_meshy.png arte/mao_cor.jpg [--palma .35,.55] [--unha .6,.3] [--lado 1024]
  --palma e --unha: quanto do claro sobra (0 a 1) e quanto o tom vai pro do dorso (0 a 1), na palma e no dorso
"""
import argparse, base64, io, json, re, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent

def malha_da_mao():
    texto = re.search(r"'([A-Za-z0-9+/=]+)'", (RAIZ / 'arte' / 'mao.js').read_text()).group(1); d = base64.b64decode(texto)
    n = struct.unpack('<I', d[12:16])[0]; g = json.loads(d[20:20 + n]); b = d[20 + n + 8:]
    def acc(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; q = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; t = {5126: 'f4', 5123: 'u2', 5125: 'u4', 5121: 'u1'}[a['componentType']]
        return np.frombuffer(b, dtype='<' + t, count=a['count'] * q, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, q)
    pr = g['meshes'][0]['primitives'][0]; return acc(pr['attributes']['TEXCOORD_0']).astype(float), acc(pr['indices']).reshape(-1, 3).astype(int)

def ilhas(n_vert, tri):
    pai = list(range(n_vert))
    def acha(x):
        while pai[x] != x: pai[x] = pai[pai[x]]; x = pai[x]
        return x
    for a, b, c in tri: pai[acha(a)] = acha(b); pai[acha(c)] = acha(b)
    raiz = np.array([acha(int(t[0])) for t in tri]); return [np.where(raiz == r)[0] for r in np.unique(raiz)]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('entrada'); ap.add_argument('saida'); ap.add_argument('--palma', default='.35,.55'); ap.add_argument('--unha', default='.6,.3'); ap.add_argument('--lado', type=int, default=1024); ap.add_argument('--so-mostra', action='store_true')
    a = ap.parse_args(); im = Image.open(a.entrada).convert('RGB'); L = im.size[0]; cor = np.asarray(im).astype(float)
    uv, tri = malha_da_mao(); grupos = sorted(ilhas(len(uv), tri), key=len, reverse=True)
    mascaras = []
    for gtri in grupos:
        m = Image.new('L', (L, L), 0); d = ImageDraw.Draw(m)
        for t in tri[gtri]: d.polygon([(float(uv[k, 0]) * L, float(1 - uv[k, 1]) * L) for k in t], fill=255)   # a linha da imagem é (1 - v): foi assim que a malha subiu pro Meshy
        mascaras.append(m)
    medias = [cor[np.asarray(m) > 0].mean(0) for m in mascaras]
    for i, (gtri, md) in enumerate(zip(grupos, medias)): print(f'ilha {i}: {len(gtri)} triângulos, cor média {md.round().astype(int)}')
    grandes = [i for i, gtri in enumerate(grupos) if len(gtri) > 300]; palma = max(grandes, key=lambda i: medias[i].sum()); dorso = min(grandes, key=lambda i: medias[i].sum())
    print('dorso', medias[dorso].round().astype(int), '| palma', medias[palma].round().astype(int))
    if a.so_mostra: return
    # Tudo que é mais claro que o dorso desce pra perto dele e perde o rosa: na palma bastante, no dorso pouco (é a unha). O que é mais escuro (dobra, sombra de junta) fica como veio.
    m = mascaras[palma].filter(ImageFilter.MaxFilter(2 * max(2, L // 256) + 1)).filter(ImageFilter.GaussianBlur(L / 700)); w = np.asarray(m).astype(float) / 255
    fora = np.ones((L, L), bool)
    for mm in mascaras: fora &= ~(np.asarray(mm.filter(ImageFilter.MaxFilter(2 * max(2, L // 256) + 1))) > 0)
    w = np.where(fora, 1, w)                                                  # o enchimento em volta das ilhas vai junto com a palma, pra borda borrada do mapa não puxar rosa
    sobra, tom = [float(x) for x in a.palma.split(',')], [float(x) for x in a.unha.split(',')]
    c = tom[0] + (sobra[0] - tom[0]) * w; mist = tom[1] + (sobra[1] - tom[1]) * w   # c: quanto do claro sobra; mist: quanto do tom vai pro do dorso
    lum = lambda v: v @ np.array([.2126, .7152, .0722]); Y = lum(cor); Yd = float(lum(medias[dorso])); claro = Y > Yd
    Y2 = np.where(claro, Yd + (Y - Yd) * c, Y); tinta = cor / np.maximum(Y, 1)[..., None]; tinta_d = medias[dorso] / Yd
    k = (mist * np.clip((Y - Yd) / (Yd * .5), 0, 1))[..., None]                 # só puxa o tom de quem é claro
    sai = np.clip((tinta * (1 - k) + tinta_d * k) * Y2[..., None], 0, 255)
    Image.fromarray(sai.round().astype(np.uint8)).resize((a.lado, a.lado), Image.LANCZOS).save(a.saida, quality=88, optimize=True); print('gravado', a.saida)

if __name__ == '__main__': main()
