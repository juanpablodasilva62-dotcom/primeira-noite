#!/usr/bin/env python3
"""Junta um personagem do Meshy num arquivo só, leve, pro jogo.

O Meshy entrega um .glb pro personagem com esqueleto e mais um .glb pra cada animação, e cada um
repete a malha inteira e uma imagem de 2 mil pontos (uns 3,7 MB por arquivo). Aqui sai um arquivo só:
a malha uma vez, a imagem reduzida e todas as animações com o nome que o jogo usa.

Uso:
  python3 ferramentas/juntar_modelo.py saida.glb personagem.glb parado=idle.glb anda=walking.glb fala=talk.glb [--imagem 1024] [--qualidade 84]

Precisa do Pillow (pip install pillow) pra reduzir a imagem.
"""
import io, json, struct, sys

TAM = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
QTD = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def le(caminho):
    d = open(caminho, 'rb').read()
    n = struct.unpack('<I', d[12:16])[0]
    return json.loads(d[20:20 + n]), d[20 + n + 8:]


class Saida:
    def __init__(self):
        self.bin, self.views, self.acc, self.visto = bytearray(), [], [], {}

    def view(self, dados, alvo=None):
        while len(self.bin) % 4: self.bin.append(0)
        v = {'buffer': 0, 'byteOffset': len(self.bin), 'byteLength': len(dados)}
        if alvo: v['target'] = alvo
        self.bin += dados; self.views.append(v); return len(self.views) - 1

    def copia(self, g, b, i, alvo=None):
        """copia os dados de um acessor de outro arquivo; dados iguais (o tempo das animações) entram uma vez só"""
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]
        passo, larg = v.get('byteStride'), TAM[a['componentType']] * QTD[a['type']]
        ini = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        dados = b[ini:ini + a['count'] * larg] if not passo or passo == larg else b''.join(b[ini + k * passo:ini + k * passo + larg] for k in range(a['count']))
        chave = (a['componentType'], a['type'], a['count'], bytes(dados))
        if chave in self.visto: return self.visto[chave]
        novo = {k: a[k] for k in ('componentType', 'count', 'type', 'min', 'max', 'normalized') if k in a}
        novo['bufferView'] = self.view(dados, alvo); self.acc.append(novo)
        self.visto[chave] = len(self.acc) - 1; return self.visto[chave]


def main():
    arg = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and not sys.argv[i - 1].startswith('--')]
    lado = int(sys.argv[sys.argv.index('--imagem') + 1]) if '--imagem' in sys.argv else 1024
    q = int(sys.argv[sys.argv.index('--qualidade') + 1]) if '--qualidade' in sys.argv else 84
    if len(arg) < 2: sys.exit(__doc__)
    destino, corpo, clipes = arg[0], arg[1], [a.split('=', 1) for a in arg[2:]]
    g, b = le(corpo); s = Saida()
    for m in g['meshes']:
        for p in m['primitives']:
            p['attributes'].pop('TANGENT', None)  # o jogo não usa relevo nesses bonecos
            p['attributes'] = {k: s.copia(g, b, i, 34962) for k, i in p['attributes'].items()}
            if 'indices' in p: p['indices'] = s.copia(g, b, p['indices'], 34963)
    for k in g.get('skins', []):
        if 'inverseBindMatrices' in k: k['inverseBindMatrices'] = s.copia(g, b, k['inverseBindMatrices'])
    for im in g.get('images', []):
        from PIL import Image
        v = g['bufferViews'][im['bufferView']]; foto = Image.open(io.BytesIO(b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])).convert('RGB')
        if max(foto.size) > lado: foto = foto.resize((lado, lado), Image.LANCZOS)
        fim = io.BytesIO(); foto.save(fim, 'JPEG', quality=q, optimize=True)
        im['bufferView'] = s.view(fim.getvalue()); im['mimeType'] = 'image/jpeg'
    nomes = [n.get('name') for n in g['nodes']]; g['animations'] = []
    for nome, caminho in clipes:
        a, ab = le(caminho)
        if [n.get('name') for n in a['nodes']] != nomes: sys.exit(f'{caminho}: o esqueleto não é o mesmo do personagem')
        for an in a.get('animations', [])[:1]:
            novo = {'name': nome, 'samplers': [], 'channels': []}
            for c in an['channels']:
                alvo, sp = c['target'], an['samplers'][c['sampler']]
                # só o quadril anda no espaço; nos outros ossos a posição é sempre a mesma e só pesa
                if alvo['path'] != 'rotation' and not (alvo['path'] == 'translation' and 'Hips' in (nomes[alvo['node']] or '')): continue
                novo['samplers'].append({'input': s.copia(a, ab, sp['input']), 'output': s.copia(a, ab, sp['output']), 'interpolation': sp.get('interpolation', 'LINEAR')})
                novo['channels'].append({'sampler': len(novo['samplers']) - 1, 'target': alvo})
            g['animations'].append(novo)
    if not g['animations']: g.pop('animations')
    g['accessors'], g['bufferViews'] = s.acc, s.views
    while len(s.bin) % 4: s.bin.append(0)
    g['buffers'] = [{'byteLength': len(s.bin)}]
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
    open(destino, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(s.bin)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(s.bin), b'BIN\x00') + bytes(s.bin))
    print(destino, round((28 + len(js) + len(s.bin)) / 1024), 'KB,', len(g.get('animations', [])), 'animações:', [x['name'] for x in g.get('animations', [])])


if __name__ == '__main__':
    main()
