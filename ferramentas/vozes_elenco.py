"""Elenco das vozes do ElevenLabs (25/12/2026): quem fala o quê, com que voz e com que jeito.

Rode  python3 ferramentas/vozes_elenco.py  pra ver o texto que foi mandado pra cada voz (modelo eleven_v4, uma gravação por personagem).
As marcas entre colchetes dizem o jeito de falar e não são ditas. Depois de gravar, vozes_cortar.py separa uma fala por arquivo.
"""
# quem fala o quê, em que ordem, com que voz do ElevenLabs e com que jeito (as marcas entre colchetes não são faladas)
import json, subprocess
import os
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import('file://%s/src/falas.js').then(m=>console.log(JSON.stringify(m.FALAS)))" % AQUI]))
MOR = {'ferreiro': 'Ferreiro', 'acaua': 'Acauã', 'menina': 'Menina-quati'}
VOZES = {'Potaba': 'BOYge8jiiI3FDxFbbxQr', 'Vó Randu': 'fs3nd19KF2GO2hLTzkBm', 'Ferreiro': '55IojctutcNBlgKOsGBe', 'Acauã': 'Vo3lgHqRkD6mBfAYzAGm', 'Menina-quati': 'HReOQZPV9tH5iTEnSbGo', 'Voz': 'DteIEjMXUS22aWAXO1zG', 'Narrador': '7BHDQqSJzFMoEVPlKFW8'}
JEITO = {'Voltei, vó. Aguenta aí.': '[breathless]', 'Bebe. Devagar.': '[softly]', 'Quem é?': '[cautiously]', 'Eu busco mais.': '[calm]', 'O rádio ligou sozinho. Falou comigo.': '[nervous]',
         'O pote secou, menino.': '[tired] [elderly voice]', 'Eu falei o quê?': '[angry]', 'Tá rindo do quê, menino?': '[surprised]', 'Vai dormir.': '[warmly]', 'Com quem você tava falando?': '[curious]', 'Nunca responde essa voz.': '[softly] [slowly]',
         'Você não me viu!': '[whispers] [mischievously]', 'Eu vi a sua luz.': '[whispers] [slowly]', 'Ela bebe. O peito dela solta.': '[softly]'}
def falas():
    for cena, linhas in F.items():
        if cena in MOR:
            for i, leva in enumerate(linhas, 1):
                for n, t in enumerate(leva, 1): yield f'{cena}-{i}-{n}.mp3', MOR[cena], t
        else:
            for i, (quem, t) in enumerate(linhas, 1): yield f'{cena}-{i}.mp3', quem or 'Narrador', t
def roteiro(quem): return [(a, t) for a, q, t in falas() if q == quem]
def texto(quem): return '\n\n[long pause]\n\n'.join((JEITO.get(t, '') + ' ' + t).strip() for a, t in roteiro(quem))
if __name__ == '__main__':
    tot = 0
    for q in VOZES: s = texto(q); tot += len(s); print('=====', q, VOZES[q], len(roteiro(q)), 'falas', len(s), 'letras'); print(s)
    print('TOTAL', tot)
